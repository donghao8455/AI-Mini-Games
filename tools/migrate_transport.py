# -*- coding: utf-8 -*-
"""从 games/vehicle-puzzle/index.html 提取 7 个载具的图形数据

老游戏是单文件 + 内联 SVG，新引擎（shared/art.js）用「注册函数」管理图形。
本脚本机械地把老游戏的 VEHICLES 数组转成新引擎可用的图形定义，
避免手抄 300+ 行 SVG 出错。

输出：shared/art.transport.js（由本脚本生成，勿手改）
      levels/transport.js（关卡数据，手工补 title/voice）

用法：py -3 tools/migrate_transport.py
"""
import json
import os
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'games', 'vehicle-puzzle', 'index.html')

# 老游戏里的辅助生成函数（模板字符串），转成新引擎里的普通函数
HELPERS = {
    'WHEEL': ('cx', 'cx'),
    'FAR_WHEELS': ('', ''),
    'BUMPER': ('stroke', 'stroke'),
}


def extract_helpers(src):
    out = {}
    for name, (arg, _) in HELPERS.items():
        m = re.search(r'const %s = [^`]*`([\s\S]*?)`;' % name, src)
        if not m:
            raise SystemExit(f'[FAIL] 找不到辅助函数 {name}')
        out[name] = m.group(1)
    return out


def _find_matching(src, start, open_ch, close_ch):
    """从 start（指向 open_ch）开始，返回配对闭合括号的位置"""
    depth = 0
    i = start
    n = len(src)
    while i < n:
        c = src[i]
        if c == open_ch:
            depth += 1
        elif c == close_ch:
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def _read_template(src, q0):
    """从开引号位置 q0 读取模板字符串内容，返回 (内容, 结束引号位置)。

    模板内部可能含嵌套的反引号（`${[...].map(x => `...`)}`），
    所以不能简单 find('`') —— 要做括号/引号配平。
    """
    i = q0 + 1
    n = len(src)
    while i < n:
        c = src[i]
        if c == '\\':
            i += 2
            continue
        if c == '`':
            # 是否为嵌套模板的开引号？——检查前面是否有未闭合的 ${ 表达式
            if _in_interpolation(src, q0, i):
                # 嵌套模板：递归读取
                _, i = _read_template(src, i)
                continue
            return src[q0 + 1:i], i
        i += 1
    return src[q0 + 1:], n


def _in_interpolation(src, start, pos):
    """判断 src[start:pos] 里的 ${ 是否有未闭合的（说明 pos 的反引号是嵌套模板的开引号）"""
    depth = 0
    i = start
    while i < pos:
        if src[i] == '\\':
            i += 2
            continue
        if src[i] == '$' and i + 1 < len(src) and src[i + 1] == '{':
            depth += 1
            i += 2
            continue
        if src[i] == '}' and depth > 0:
            depth -= 1
        i += 1
    return depth > 0


def _read_js_expression(src, start):
    """从 start 开始读一个 JS 表达式，返回 (表达式文本, 结束位置)。

    支持：函数调用 WHEEL(120)、数组字面量 [1,2,3]、以及
    跨行的 [...].map(x => `...`) 形式（模板字符串内部要整体带过）。
    """
    i = start
    n = len(src)
    depth = 0
    while i < n:
        c = src[i]
        if c in '([{':
            depth += 1
        elif c in ')]}':
            if depth == 0:
                break
            depth -= 1
        elif c == '`':
            # 模板字符串：整体跳过
            j = src.find('`', i + 1)
            if j < 0:
                break
            i = j
        elif c == "'":
            j = src.find("'", i + 1)
            if j < 0:
                break
            i = j
        elif depth == 0 and c == ',':
            break
        i += 1
    return ' '.join(src[start:i].split()), i


def _split_top_level_objects(seg):
    """把数组内容按「顶层对象」切分。

    seg 是数组的**内部**（不含外层括号），所以顶层对象的 { } 深度是 1，
    parts 数组里的对象深度是 2 —— 只收深度 1 的对象。
    """
    objs = []
    depth = 0
    start = -1
    for i, c in enumerate(seg):
        if c == '{':
            depth += 1
            if depth == 1 and start < 0:
                start = i
        elif c == '}':
            if depth == 1 and start >= 0:
                objs.append(seg[start:i + 1])
                start = -1
            depth -= 1
    return objs


def parse_vehicles(src):
    """把 VEHICLES 数组解析成 Python 结构。

    老游戏的字段值是模板字符串（可能含 ${...} 插值），
    这里只做结构解析，模板留到后面用正则替换成 JS 表达式。
    """
    i = src.index('const VEHICLES = [')
    arr_open = src.index('[', i)
    arr_close = _find_matching(src, arr_open, '[', ']')
    seg = src[arr_open + 1:arr_close]

    vehicles = []
    for body in _split_top_level_objects(seg):
        mid = re.search(r"\bid:\s*'(\w+)'", body)
        if not mid:
            continue
        veh = {'id': mid.group(1)}

        # baseUnder / base / overlay：值为反引号模板
        for key in ('baseUnder', 'base', 'overlay'):
            mm = re.search(r'(?:^|,)\s*%s:\s*`' % key, body, re.M)
            if not mm:
                continue
            q0 = mm.end() - 1
            tpl, _ = _read_template(body, q0)
            veh[key] = tpl

        # parts 数组（深度 2 的对象）
        pm = re.search(r'(?:^|,)\s*parts:\s*\[', body, re.M)
        parts = []
        if pm:
            p_open = pm.end() - 1
            p_close = _find_matching(body, p_open, '[', ']')
            pseg = body[p_open + 1:p_close]
            for pobj in _split_top_level_objects(pseg):
                pid = re.search(r"\bid:\s*'(\w+)'", pobj)
                pname = re.search(r"\bname:\s*'([^']+)'", pobj)
                part = {'id': pid.group(1) if pid else 'part%d' % len(parts),
                        'name': pname.group(1) if pname else ''}
                lay = re.search(r"\blayer:\s*'(\w+)'", pobj)
                if lay:
                    part['layer'] = lay.group(1)
                z = re.search(r"\bz:\s*(\d+)", pobj)
                if z:
                    part['z'] = int(z.group(1))
                ds = re.search(r"\bdragScale:\s*([\d.]+)", pobj)
                if ds:
                    part['dragScale'] = float(ds.group(1))
                am = re.search(r'\bart:\s*`', pobj)
                if am:
                    q0 = am.end() - 1
                    tpl, _ = _read_template(pobj, q0)
                    part['art'] = tpl
                    part['artExpr'] = None
                else:
                    # art 是表达式：WHEEL(120) / BUMPER('#a7aeb8') / [..].map(x => `...`)
                    am2 = re.search(r'\bart:\s*', pobj)
                    if am2:
                        expr, consumed = _read_js_expression(pobj, am2.end())
                        part['artExpr'] = expr
                        part['art'] = ''
                    else:
                        part['artExpr'] = None
                        part['art'] = ''
                parts.append(part)
        veh['parts'] = parts
        vehicles.append(veh)
    return vehicles


def subst(tpl, helpers):
    """把模板里的 ${WHEEL(120)} / ${FAR_WHEELS} / ${BUMPER('#a7aeb8')} 换成 JS 表达式"""
    def repl(m):
        expr = m.group(1).strip()
        mm = re.match(r'^(\w+)(?:\((.*)\))?$', expr)
        if not mm or mm.group(1) not in helpers:
            return m.group(0)      # 保持原样（后续人工确认）
        return "{{HELPER:%s}}" % mm.group(1)
    return re.sub(r'\$\{([^}]*)\}', repl, tpl)


def shift_svg_coords(svg, dx, dy):
    """把 SVG 里的 x/y/cx/cy 坐标整体平移。

    不能用 <g transform> —— getBBox() 拿到的是变换后的包围盒，
    而引擎用包围盒中心做吸附定位，包裹 transform 会让「同一个图形里
    多个不同位置的元素」算出相同的中心（例如两个车轮）。
    """
    def repl(m):
        attr, num = m.group(1), float(m.group(2))
        v = num + (dx if attr in ('x', 'cx', 'x1', 'x2') else dy)
        # 整数保持整数
        return '%s="%s"' % (attr, str(int(v)) if v == int(v) else round(v, 2))
    # 只处理属性形式 x= cx= y= cy= 等，不动 path d 里的数据
    return re.sub(r'\b(x|y|cx|cy|x1|y1|x2|y2)="(-?[\d.]+)"', repl, svg)


def js_escape(s, keep_interp=False):
    """把多行模板安全地嵌进 JS 反引号。

    keep_interp=True 时保留 ${...} 插值（用于 base/part 里原本就有表达式的模板）。

    关键点：**${ } 表达式内部**的反引号与反斜杠不能转义，
    否则 `${[...].map(x => `...`)}` 这种嵌套模板会被转义坏。
    所以要分段处理：表达式内外的转义规则不同。
    """
    if not keep_interp:
        # helper 函数内部：${cx} 是函数参数，必须转义成 \${cx}
        return s.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')

    out = []
    i = 0
    n = len(s)
    while i < n:
        c = s[i]
        if c == '\\':
            out.append('\\\\')
            i += 2
            continue
        if c == '$' and i + 1 < n and s[i + 1] == '{':
            # 表达式段：原样保留到配对的 }
            j = _match_brace(s, i + 1)
            out.append(s[i:j + 1])
            i = j + 1
            continue
        if c == '`':
            out.append('\\`')
            i += 1
            continue
        out.append(c)
        i += 1
    return ''.join(out)


def _match_brace(s, open_pos):
    """s[open_pos] 是 '{'，返回配对的 '}' 位置（跳过嵌套字符串与模板）"""
    depth = 0
    i = open_pos
    n = len(s)
    while i < n:
        c = s[i]
        if c == '\\':
            i += 2
            continue
        if c == '`':
            _, i = _read_template(s, i)
            continue
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return n - 1


def extract_offset(src):
    """老游戏把整个世界平移了 (WX, WY)，新引擎没有这层 —— 迁移时要补上"""
    m = re.search(r'const WX = (\d+), WY = (\d+);', src)
    if not m:
        raise SystemExit('[FAIL] 找不到 WX/WY 偏移')
    return int(m.group(1)), int(m.group(2))


def extract_pattern(src):
    """取出老游戏的 <defs><pattern> 块（出租车格子纹理用到 url(#chk)）"""
    m = re.search(r'const PATTERN = `([\s\S]*?)`;', src)
    return m.group(1) if m else ''


def main():
    src = open(SRC, encoding='utf-8').read()
    helpers = extract_helpers(src)
    pattern = extract_pattern(src)
    wx, wy = extract_offset(src)
    print(f'[pattern] defs 块：{"已找到" if pattern else "无"}')
    print(f'[offset] 老游戏世界平移 ({wx}, {wy}) → 迁移时补上')
    vehicles = parse_vehicles(src)
    print(f'[parse] 解析到 {len(vehicles)} 个载具：' + ', '.join(v['id'] for v in vehicles))

    # 校验：每个载具都要有 base 和 parts
    for v in vehicles:
        if 'base' not in v:
            print(f'[warn] {v["id"]} 缺 base')
        if not v['parts']:
            print(f'[warn] {v["id"]} 缺 parts')

    out = []
    out.append('/* =====================================================================')
    out.append(' * shared/art.transport.js —— 载具图形定义（7 个交通工具）')
    out.append(' *')
    out.append(' * 由 tools/migrate_transport.py 从老游戏 games/vehicle-puzzle/index.html')
    out.append(' * 机械转换而来，**请勿手改**——要改图形请改生成脚本后重跑。')
    out.append(' *')
    out.append(' * 坐标系与老游戏完全一致（画布 1080×608，art 坐标即最终位置），')
    out.append(' * 因此迁移后拼装手感与老版本一致。')
    out.append(' * ===================================================================== */')
    out.append("(function () {")
    out.append("  'use strict';")
    out.append("  var PH = window.PH = window.PH || {};")
    out.append("  var NS = 'http://www.w3.org/2000/svg';")
    out.append("  /* 老游戏把世界平移了 (%d, %d)；新引擎没有这层，这里补上 */" % (wx, wy))
    out.append("  var OX = %d, OY = %d;" % (wx, wy))
    out.append("")
    out.append("  /* ---- 老游戏的三个图形生成器（从原文件平移） ---- */")
    out.append("  function WHEEL(cx) { return `" + js_escape(helpers['WHEEL'], keep_interp=True) + "`; }")
    out.append("  function FAR_WHEELS() { return `" + js_escape(helpers['FAR_WHEELS'], keep_interp=True) + "`; }")
    out.append("  function BUMPER(stroke) { return `" + js_escape(helpers['BUMPER'], keep_interp=True) + "`; }")
    out.append("")
    if pattern:
        out.append("  /* 出租车的格子纹理（url(#chk) 需要这个定义） */")
        out.append("  var PATTERN = `" + js_escape(pattern, keep_interp=True) + "`;")
        out.append("")

    for v in vehicles:
        out.append("  /* ================= %s ================= */" % v['id'])
        out.append("  function art_%s() {" % v['id'])
        out.append("    /* 老游戏把世界平移了 (%d, %d)；这里用一层 <g> 补上。 */" % (wx, wy))
        out.append("    var T = '<g transform=\"translate(%d %d)\">';" % (wx, wy))
        out.append("    return {")
        if 'baseUnder' in v:
            out.append("      baseUnder: T + FAR_WHEELS() + '</g>',")
        base_tpl = v['base']
        # 若图形里用了 url(#xxx)，说明依赖 <defs>，需要在 base 顶部注入
        if 'url(#' in (base_tpl + ''.join(p.get('art', '') for p in v['parts'])):
            base_tpl = '${PATTERN}' + base_tpl
        out.append("      base: T + `" + js_escape(base_tpl, keep_interp=True) + "` + '</g>',")
        if 'overlay' in v:
            out.append("      overlay: T + `" + js_escape(v['overlay'], keep_interp=True) + "` + '</g>',")
        out.append("      parts: [")
        for p in v['parts']:
            fields = ["id: '%s'" % p['id'], "name: '%s'" % p['name']]
            if 'layer' in p:
                fields.append("layer: '%s'" % p['layer'])
            if 'z' in p:
                fields.append("z: %d" % p['z'])
            if 'dragScale' in p:
                fields.append("dragScale: %s" % p['dragScale'])
            if p.get('artExpr'):
                # 原样是函数调用表达式，直接搬过去（helper 函数已在上方定义）
                out.append("        { %s, art: T + %s + '</g>' }," % (", ".join(fields), p['artExpr']))
            else:
                out.append("        { %s, art: T + `%s` + '</g>' }," % (", ".join(fields), js_escape(p['art'], keep_interp=True)))
        out.append("      ]")
        out.append("    };")
        out.append("  }")
        out.append("")

    out.append("  /* ---- 注册 ---- */")
    for v in vehicles:
        out.append("  PH.Art.register('transport-%s', art_%s);" % (v['id'], v['id']))
    out.append("})();")

    dest = os.path.join(ROOT, 'shared', 'art.transport.js')
    with open(dest, 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')
    print(f'[ok] 已生成 {os.path.relpath(dest, ROOT)}')
    print('提示：taxi 的格子纹理（PATTERN）需要额外处理，见下方校验输出')

    # 校验：是否残留未处理的插值
    text = '\n'.join(out)
    left = re.findall(r'\$\{[^}]*\}', text)
    if left:
        uniq = sorted(set(left))
        print(f'[warn] 残留 {len(left)} 处插值（形如 ${{cx}}，是 helper 函数的参数，正常）：{uniq[:6]}')


if __name__ == '__main__':
    main()
