# -*- coding: utf-8 -*-
"""把 AI 生成的插画加工成游戏可直接用的位图素材。

流程（全部在仓库外的中转目录里做，最后只把成品写进 shared/img/）：

  1. items  —— 单个物品：擦掉右下角水印 → 边界泛洪去白底 → 裁到内容包围盒
               → 缩放到 512px 以内 → shared/img/item_<id>.webp
  2. src    —— 把现有矢量关卡图渲染结果排版成 1024×1024 白底图，
               作为 ImageGen 图生图的「版式参考」（保持零件位置）
  3. levels —— 图生图结果按「内容包围盒 ↔ 原矢量包围盒」对齐回画布坐标，
               再用原矢量零件的形状（外扩一圈）从同一张插画里把零件切出来，
               保证拼回去像素级重合。

用法：
  py -3 tools/build_art_images.py items
  py -3 tools/build_art_images.py src
  py -3 tools/build_art_images.py levels
  py -3 tools/build_art_images.py all
"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter
import numpy as np

sys.stdout.reconfigure(encoding='utf-8')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = os.path.join(os.environ.get('TEMP', '/tmp'), 'puzzle-art')
VEC = os.path.join(TMP, 'vec')
RAW = os.path.join(TMP, 'raw')
SRC = os.path.join(TMP, 'src')
OUT = os.path.join(ROOT, 'shared', 'img')

SCALE = 2                      # tools/dump_art.js 的渲染倍率
VW, VH = 1080, 608             # 画布 viewBox
CANVAS_PX = (VW * SCALE, VH * SCALE)

TOL = 14                       # 近白判定：每个通道 >= 255-TOL
SAT_TOL = 16                   # 且通道极差 <= SAT_TOL（避免把奶油色/浅蓝当白底）
SHADOW_TOL = 60                # 第二遍：浅灰 / 浅粉的投影也算背景（通道 >= 255-SHADOW_TOL）
SHADOW_SAT = 30                # 且极差 <= SHADOW_SAT
BG = 128                       # flood_background 把边界连通的近白标成这个值
DILATE_PART = 9                # 零件蒙版外扩（工作分辨率像素）


# ---------------------------------------------------------------- 基础工具
def erase_watermark(im):
    """把右下角的水印区域涂白（生成图右下角固定有「AI生成」字样）"""
    im = im.convert('RGBA')
    w, h = im.size
    d = ImageDraw.Draw(im)
    d.rectangle([int(w * 0.84), int(h * 0.90), w, h], fill=(255, 255, 255, 255))
    return im


def near_white_mask(im, tol=TOL, sat=SAT_TOL):
    """近白像素掩版：每个通道都够亮，且通道极差很小（奶油色 / 浅蓝不会被误判）

    注意：Image.fromarray 返回的是只读图（与 numpy 缓冲区共享内存），
    floodfill 往里写会抛 ValueError 并被它自己吞掉 —— 必须 copy() 一份。
    """
    a = np.asarray(im.convert('RGBA')).astype(np.int16)
    rgb = a[:, :, :3]
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    ok = (mn >= 255 - tol) & ((mx - mn) <= sat) & (a[:, :, 3] > 0)
    return Image.fromarray((ok * 255).astype(np.uint8)).copy()


def flood_background(mask):
    """把「与图像边界连通」的近白区域标成 BG=128，其余保持 255（前景）。

    注意：不能直接填 0 —— 掩版里 0 本来就表示「不是近白」，
    填 0 之后背景和物体就分不出来了。内部的白（眼白、船舱）不是边界连通，
    所以不会被填掉。
    """
    w, h = mask.size
    seeds = []
    mp = mask.load()
    for x in range(w):
        if mp[x, 0]: seeds.append((x, 0))
        if mp[x, h - 1]: seeds.append((x, h - 1))
    for y in range(h):
        if mp[0, y]: seeds.append((0, y))
        if mp[w - 1, y]: seeds.append((w - 1, y))
    for s in seeds:
        ImageDraw.floodfill(mask, s, BG, thresh=0)
    return mask


def cut_alpha(im):
    """返回去掉白底后的 RGBA 图"""
    mask = near_white_mask(im)
    flood_background(mask)
    # 第二遍：更宽松的「浅灰 / 浅粉」也当成背景 —— 生成图偶尔会带一圈柔和投影，
    # 它同样是边界连通的浅色，但物体的描边是暖棕色，泛洪到描边就会停住。
    loose = near_white_mask(im, SHADOW_TOL, SHADOW_SAT)
    flood_background(loose)
    bg = (np.asarray(mask) == BG) | (np.asarray(loose) == BG)
    fg = Image.fromarray(np.where(bg, 0, 255).astype(np.uint8))
    # 前景向内收 1px：把抗锯齿留下的浅色边一起吃掉，避免非白底上出现白边
    keep = fg.filter(ImageFilter.MinFilter(3))
    arr = np.asarray(im.convert('RGBA')).copy()
    arr[np.asarray(keep) == 0, 3] = 0
    return Image.fromarray(arr)


def content_bbox(im):
    """按 alpha 求内容包围盒；没有内容时返回 None"""
    bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    return bb


def fit(im, max_side):
    w, h = im.size
    m = max(w, h)
    if m <= max_side:
        return im
    k = max_side / m
    return im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)


def save_webp(im, path, max_side, quality=88):
    im = fit(im, max_side)
    im.save(path, 'WEBP', quality=quality, method=5, exact=True)
    return im.size


# ---------------------------------------------------------------- items
def build_items(max_side=512):
    layout = json.load(open(os.path.join(VEC, 'layout.json'), encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    data = {}
    for iid, info in layout['items'].items():
        raw = None
        for fn in os.listdir(RAW):
            if fn.startswith('item_%s_' % iid) and fn.endswith('.png'):
                raw = os.path.join(RAW, fn)
        if not raw:
            print('[skip] 缺少原图 item_%s' % iid)
            continue
        im = cut_alpha(erase_watermark(Image.open(raw)))
        bb = content_bbox(im)
        if not bb:
            print('[warn] item_%s 去底后没有内容' % iid)
            continue
        im = im.crop(bb)
        size = save_webp(im, os.path.join(OUT, 'item_%s.webp' % iid), max_side)
        # 目标显示尺寸：保持长宽比，装进原矢量图形的包围盒里（meet），
        # 并保留原包围盒的中心点，这样关卡里的摆放位置不会跑。
        ob = info['bb']
        bw, bh = bb[2] - bb[0], bb[3] - bb[1]
        k = min(ob['w'] / bw, ob['h'] / bh)
        w = bw * k
        h = bh * k
        data[iid] = {'src': 'item_%s.webp' % iid,
                     'cx': round(ob['x'] + ob['w'] / 2, 1), 'cy': round(ob['y'] + ob['h'] / 2, 1),
                     'w': round(w, 1), 'h': round(h, 1),
                     'px': [size[0], size[1]]}
        print('item %-14s %4dx%-4d → %5.1fx%-5.1f @ (%.1f, %.1f)' %
              (iid, size[0], size[1], w, h, data[iid]['cx'], data[iid]['cy']))
    return data


# ---------------------------------------------------------------- src（给 ImageGen 的版式参考）
def build_src():
    layout = json.load(open(os.path.join(VEC, 'layout.json'), encoding='utf-8'))
    os.makedirs(SRC, exist_ok=True)
    meta = {}
    for lid in layout['levels']:
        full = Image.open(os.path.join(VEC, 'full_%s.png' % lid)).convert('RGBA')
        # 先按和生成图完全相同的规则去底，再求内容包围盒：
        # 矢量底图里常有浅色地面投影，AI 重画时未必会画，两者包围盒不一致就会对齐歪。
        full = cut_alpha(full)
        bb = content_bbox(full)
        cb = [bb[0] / SCALE, bb[1] / SCALE, bb[2] / SCALE, bb[3] / SCALE]   # 画布坐标
        cw, ch = bb[2] - bb[0], bb[3] - bb[1]
        canvas = Image.new('RGB', (1024, 1024), (255, 255, 255))
        k = min(1024 * 0.86 / cw, 1024 * 0.86 / ch)
        crop = full.crop(bb).resize((max(1, round(cw * k)), max(1, round(ch * k))), Image.LANCZOS)
        ox = (1024 - crop.width) // 2
        oy = (1024 - crop.height) // 2
        canvas.paste(crop, (ox, oy), crop)
        canvas.save(os.path.join(SRC, 'src_%s.png' % lid))
        meta[lid] = {'canvas_bbox': cb, 'src': 'src_%s.png' % lid}
        print('src %-18s 画布包围盒 x=%.0f y=%.0f w=%.0f h=%.0f' %
              (lid, cb[0], cb[1], cb[2] - cb[0], cb[3] - cb[1]))
    json.dump(meta, open(os.path.join(SRC, 'meta.json'), 'w'), indent=1)


# ---------------------------------------------------------------- levels
def build_levels(max_base=1200, max_part=700, fade=0.72):
    """关卡：整张插画对齐回画布 → 底图（零件位置淡出成「幽灵提示」）+ 各零件切块。

    零件切块用「原矢量零件形状 − 画在它上面的所有东西」得到可见区域，
    所以 under 层的车轮 / 机翼不会把压在它上面的车身像素一起切进来。
    """
    layout = json.load(open(os.path.join(VEC, 'layout.json'), encoding='utf-8'))
    meta = json.load(open(os.path.join(SRC, 'meta.json'), encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    data = {}
    for lid, info in layout['levels'].items():
        raw = None
        for fn in os.listdir(RAW):
            if fn.startswith('gen_%s' % lid) and fn.endswith('.png'):
                raw = os.path.join(RAW, fn)
        if not raw:
            print('[skip] 缺少原图 gen_%s' % lid)
            continue
        gen = cut_alpha(erase_watermark(Image.open(raw)))
        gb = content_bbox(gen)
        if not gb:
            print('[warn] gen_%s 去底后没有内容' % lid)
            continue
        cb = meta[lid]['canvas_bbox']
        gw, gh = gb[2] - gb[0], gb[3] - gb[1]
        cw, ch = cb[2] - cb[0], cb[3] - cb[1]
        # 让生成图的内容包围盒对齐到原矢量图的内容包围盒（等比，居中）
        s = min(cw / gw, ch / gh)
        gw2, gh2 = gw * s, gh * s
        cx = (cb[0] + cb[2]) / 2 - gw2 / 2
        cy = (cb[1] + cb[3]) / 2 - gh2 / 2
        # 把整张生成图按这个映射重采样到工作分辨率画布
        k = SCALE * s
        tw, th = max(1, round(gen.width * k)), max(1, round(gen.height * k))
        big = gen.resize((tw, th), Image.LANCZOS)
        offx = round((cx - gb[0] * s) * SCALE)
        offy = round((cy - gb[1] * s) * SCALE)
        aligned = Image.new('RGBA', CANVAS_PX, (0, 0, 0, 0))
        x0, y0 = max(0, offx), max(0, offy)
        x1, y1 = min(CANVAS_PX[0], offx + tw), min(CANVAS_PX[1], offy + th)
        if x1 > x0 and y1 > y0:
            aligned.alpha_composite(big.crop((x0 - offx, y0 - offy, x1 - offx, y1 - offy)), (x0, y0))
        abb = content_bbox(aligned)

        # ---- 真实叠放顺序：baseUnder → under 零件 → base → overlay → over 零件 ----
        by_z = lambda p: p['z']
        under = sorted([p for p in info['parts'] if p['layer'] == 'under'], key=by_z)
        over = sorted([p for p in info['parts'] if p['layer'] != 'under'], key=by_z)
        order = ([('layer', 'baseUnder')] + [('part', p) for p in under] +
                 [('layer', 'base'), ('layer', 'overlay')] + [('part', p) for p in over])

        def mask_of(kind, ref):
            fn = ('part_%s__%s.png' % (lid, ref['id'])) if kind == 'part' else ('%s_%s.png' % (ref, lid))
            path = os.path.join(VEC, fn)
            if not os.path.exists(path):
                return None
            return Image.open(path).convert('RGBA').getchannel('A')

        # 从后往前扫一遍，累积「画在它后面的东西」= 遮挡
        occ = None
        vis, occ_after = {}, {}
        for kind, ref in reversed(order):
            m = mask_of(kind, ref)
            if m is None:
                continue
            if kind == 'part':
                vis[ref['id']] = m if occ is None else ImageChops.subtract(m, occ)
                occ_after[ref['id']] = occ
            occ = m if occ is None else ImageChops.lighter(occ, m)

        # 外扩一圈再扣掉遮挡：既能包住 AI 画歪的那点边，又不会把邻居的像素带进来
        part_mask, union = {}, None
        for p in info['parts']:
            v = vis.get(p['id'])
            if v is None:
                print('[warn] %s/%s 没有蒙版' % (lid, p['id']))
                continue
            g = v.filter(ImageFilter.MaxFilter(DILATE_PART * 2 + 1))
            o = occ_after.get(p['id'])
            if o is not None:
                g = ImageChops.subtract(g, o)
            part_mask[p['id']] = g
            union = g if union is None else ImageChops.lighter(union, g)

        # ---- 底图：零件位置淡出，幼儿能看到「这里缺一块」 ----
        base = aligned.copy()
        if union is not None:
            a = np.asarray(base.getchannel('A')).astype(np.float32)
            u = np.asarray(union).astype(np.float32) / 255.0
            a = a * (1.0 - fade * u)
            base.putalpha(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)))
        base = base.crop(abb)
        size = save_webp(base, os.path.join(OUT, 'lv_%s.webp' % lid), max_base)
        entry = {
            'base': {'src': 'lv_%s.webp' % lid,
                     'x': round(abb[0] / SCALE, 2), 'y': round(abb[1] / SCALE, 2),
                     'w': round((abb[2] - abb[0]) / SCALE, 2), 'h': round((abb[3] - abb[1]) / SCALE, 2),
                     'px': [size[0], size[1]]},
            'parts': []
        }
        for p in info['parts']:
            g = part_mask.get(p['id'])
            if g is None:
                continue
            pbb = g.point(lambda v: 255 if v > 8 else 0).getbbox()
            if not pbb:
                print('[warn] %s/%s 蒙版为空' % (lid, p['id']))
                continue
            piece = aligned.crop(pbb)
            m = g.crop(pbb)
            # alpha = 插画自身的 alpha × 蒙版
            a = Image.composite(piece.getchannel('A'), Image.new('L', piece.size, 0), m)
            piece.putalpha(a)
            psize = save_webp(piece, os.path.join(OUT, 'lv_%s__%s.webp' % (lid, p['id'])), max_part)
            entry['parts'].append({
                'id': p['id'], 'name': p['name'], 'z': p['z'], 'dragScale': p['dragScale'] or 0,
                'src': 'lv_%s__%s.webp' % (lid, p['id']),
                'x': round(pbb[0] / SCALE, 2), 'y': round(pbb[1] / SCALE, 2),
                'w': round((pbb[2] - pbb[0]) / SCALE, 2), 'h': round((pbb[3] - pbb[1]) / SCALE, 2),
                'px': [psize[0], psize[1]]
            })
        data[lid] = entry
        print('level %-18s base %dx%d, %d parts' % (lid, size[0], size[1], len(entry['parts'])))
    return data


# ---------------------------------------------------------------- 质检拼图
def build_check(bg=(0xFB, 0xF6, 0xEE)):
    """把每关的「底图」和「底图 + 全部零件」并排画出来，肉眼验收拼回去有没有缝"""
    txt = open(os.path.join(OUT, 'art-data.js'), encoding='utf-8').read()
    data = json.loads(txt.split('PH.ArtData = ')[1].rsplit(';', 1)[0])
    rows = []
    for lid, e in data.get('levels', {}).items():
        b = e['base']
        canvas = Image.new('RGBA', CANVAS_PX, bg + (255,))
        base = Image.open(os.path.join(OUT, b['src'])).convert('RGBA')
        base = base.resize((round(b['w'] * SCALE), round(b['h'] * SCALE)), Image.LANCZOS)
        canvas.alpha_composite(base, (round(b['x'] * SCALE), round(b['y'] * SCALE)))
        only = canvas.copy()
        for p in e['parts']:
            im = Image.open(os.path.join(OUT, p['src'])).convert('RGBA')
            im = im.resize((round(p['w'] * SCALE), round(p['h'] * SCALE)), Image.LANCZOS)
            canvas.alpha_composite(im, (round(p['x'] * SCALE), round(p['y'] * SCALE)))
        x0 = min(b['x'], min([p['x'] for p in e['parts']] or [b['x']])) * SCALE - 20
        y0 = min(b['y'], min([p['y'] for p in e['parts']] or [b['y']])) * SCALE - 20
        x1 = max(b['x'] + b['w'], max([p['x'] + p['w'] for p in e['parts']] or [0])) * SCALE + 20
        y1 = max(b['y'] + b['h'], max([p['y'] + p['h'] for p in e['parts']] or [0])) * SCALE + 20
        box = (int(max(0, x0)), int(max(0, y0)), int(min(CANVAS_PX[0], x1)), int(min(CANVAS_PX[1], y1)))
        rows.append((lid, only.crop(box), canvas.crop(box)))
    if not rows:
        print('[check] 没有关卡数据')
        return
    w = max(r[1].width for r in rows)
    h = sum(r[1].height + 12 for r in rows)
    sheet = Image.new('RGB', (w * 2 + 24, h), (0xE9, 0xE1, 0xD4))
    y = 0
    for lid, a, b in rows:
        sheet.paste(a.convert('RGB'), (0, y))
        sheet.paste(b.convert('RGB'), (w + 24, y))
        y += a.height + 12
    out = os.path.join(TMP, 'check_levels.png')
    sheet.save(out)
    print('写出', out, sheet.size)


def build_sheet(cell=180, cols=8, bg=(0xF6, 0xEE, 0xE2)):
    """把 shared/img 下的成品拼成一张带棋盘格的检查图，方便肉眼验收"""
    files = sorted(fn for fn in os.listdir(OUT) if fn.endswith('.webp'))
    if not files:
        print('[sheet] 没有成品')
        return
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cell, rows * (cell + 16)), bg)
    d = ImageDraw.Draw(sheet)
    for i, fn in enumerate(files):
        im = Image.open(os.path.join(OUT, fn)).convert('RGBA')
        k = min((cell - 12) / im.width, (cell - 12) / im.height)
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        x = (i % cols) * cell + (cell - im.width) // 2
        y = (i // cols) * (cell + 16) + (cell - im.height) // 2
        # 棋盘格底：一眼看出哪里没抠干净
        for cy in range(0, cell, 12):
            for cx in range(0, cell, 12):
                if (cx // 12 + cy // 12) % 2:
                    d.rectangle([(i % cols) * cell + cx, (i // cols) * (cell + 16) + cy,
                                 (i % cols) * cell + cx + 11, (i // cols) * (cell + 16) + cy + 11],
                                fill=(0xE6, 0xDC, 0xCC))
        sheet.paste(im, (x, y), im)
        d.text(((i % cols) * cell + 4, (i // cols) * (cell + 16) + cell + 2),
               fn[:-5][:26], fill=(0x6B, 0x5B, 0x4B))
    out = os.path.join(TMP, 'sheet.png')
    sheet.save(out)
    print('写出', out, sheet.size)


# ---------------------------------------------------------------- 入口
def main():
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    out_path = os.path.join(OUT, 'art-data.js')
    data = {}
    if os.path.exists(out_path):
        txt = open(out_path, encoding='utf-8').read()
        head = 'PH.ArtData = '
        txt = txt[txt.index(head) + len(head):]
        data = json.loads(txt[:txt.rindex('}') + 1])
    if what in ('items', 'all'):
        data['items'] = build_items()
    if what in ('src', 'all'):
        build_src()
    if what in ('levels', 'all'):
        # 只增量合并：raw/ 里缺原图的旧关卡保留 art-data.js 里已有条目
        levels = dict(data.get('levels') or {})
        levels.update(build_levels())
        data['levels'] = levels
    if what == 'sheet':
        build_sheet()
        return
    if what == 'check':
        build_check()
        return
    os.makedirs(OUT, exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write('/* 由 tools/build_art_images.py 生成，请勿手改 */\n')
        f.write('window.PH = window.PH || {};\nPH.ArtData = ')
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write(';\n')
    print('写出', out_path)


if __name__ == '__main__':
    main()
