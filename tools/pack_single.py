# -*- coding: utf-8 -*-
"""把 拼拼乐大厅打包成单个可分发的 HTML 文件

背景：仓库开发期按 shared/packs/levels 分文件（便于维护），但家长可能只想把
「一个游戏」单独拷走。file:// 下传统 <script src> 仍然可用，本脚本把这些脚本
与样式内联进一个 .html，产出可直接双击运行的单文件版本。

注意：音频仍是外部文件（mp3），单文件不含音频；音频目录需与 HTML 同级拷贝。

用法：
  py -3 tools/pack_single.py                # 输出 games/vehicle-puzzle/dist/puzzle-hall.html
  py -3 tools/pack_single.py -o out.html
"""
import os
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'games', 'vehicle-puzzle', 'index.html')
DEFAULT_OUT = os.path.join(ROOT, 'games', 'vehicle-puzzle', 'dist', 'puzzle-hall.html')

# 需要内联的脚本（顺序即加载顺序）
CORE = [
    '../../shared/core.js',
    '../../shared/audio.js',
    '../../shared/parts.js',
    '../../shared/art.js',
    '../../shared/art.transport.js',
    '../../shared/art.animals.js',
    '../../shared/img/art-data.js',
    '../../shared/art.img.js',
    '../../shared/drag.js',
]

# 位图素材目录（art-data.js 里的 src 会被换成 data: URI，单文件才能脱离目录运行）
IMG_DIR = os.path.normpath(os.path.join(ROOT, 'shared', 'img'))


def scan(dir_rel):
    """扫描目录下的 *.js，返回相对 games/vehicle-puzzle 的相对路径（排序）

    机制包与关卡数据目录**自动扫描**，新增文件不用改这个脚本。
    加载顺序不影响结果：所有注册都在最后的 PH.init() 之前完成。"""
    d = os.path.normpath(os.path.join(os.path.dirname(SRC), dir_rel))
    if not os.path.isdir(d):
        return []
    out = []
    for fn in sorted(os.listdir(d)):
        if fn.endswith('.js'):
            out.append(dir_rel.rstrip('/') + '/' + fn)
    return out


def all_scripts():
    return CORE + scan('../../packs') + scan('../../levels')


def read(rel):
    path = os.path.normpath(os.path.join(os.path.dirname(SRC), rel))
    with open(path, encoding='utf-8') as f:
        return f.read()


def inline_images(js):
    """把 art-data.js 里的 "src": "xxx.webp" 换成 data: URI"""
    import base64
    import mimetypes

    def repl(m):
        fn = m.group(1)
        path = os.path.join(IMG_DIR, fn)
        if not os.path.exists(path):
            print(f'[warn] 缺少位图 {fn}，保持原路径')
            return m.group(0)
        mime = mimetypes.guess_type(fn)[0] or 'image/webp'
        with open(path, 'rb') as f:
            b64 = base64.b64encode(f.read()).decode('ascii')
        return '"src": "data:%s;base64,%s"' % (mime, b64)

    return re.sub(r'"src": "([^"]+\.webp)"', repl, js)


def main():
    out = DEFAULT_OUT
    if '-o' in sys.argv:
        i = sys.argv.index('-o')
        out = os.path.abspath(sys.argv[i + 1])
    html = open(SRC, encoding='utf-8').read()

    # 内联样式
    css = read('../../shared/base.css')
    html = html.replace(
        '<link rel="stylesheet" href="../../shared/base.css">',
        '<style>\n' + css + '\n</style>'
    )

    # 内联脚本
    for rel in all_scripts():
        js = read(rel)
        if rel.endswith('art-data.js'):
            js = inline_images(js)
        # 脚本里若出现 </script> 会提前闭合标签
        js = js.replace('</script>', '<\\/script>')
        tag = '<script src="%s"></script>' % rel
        if tag not in html:
            print(f'[warn] 页面里找不到 {tag}，已跳过')
            continue
        html = html.replace(tag, '<script>\n' + js + '\n</script>')

    # 路径改写：单文件里音频在同级 audio/ 目录
    html = html.replace('data-audio-base="../../shared/audio/"', 'data-audio-base="audio/"')
    html = html.replace('data-voice-base="audio/"', 'data-voice-base="audio/"')

    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)

    size = os.path.getsize(out)
    print(f'[ok] 已生成 {out}  ({size // 1024} KB)')
    print('提示：音频不在单文件内，需把 shared/audio/ 与 games/vehicle-puzzle/audio/ 的 mp3 拷到同级 audio/ 目录。')


if __name__ == '__main__':
    main()
