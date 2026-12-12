# -*- coding: utf-8 -*-
"""静态检查图形库文件：函数引用是否存在

背景：图形库是一个大 IIFE。若中间引用了一个不存在的函数（如把
umbrellaArt 误写成 umbrellaItem），会抛 ReferenceError，
**整个文件从那一行起全部不执行** —— PH.Art.items、PH.Art.item
都不会被定义，页面报「PH.Art.item is not a function」，
但 node --check 查不出来（那是语法检查，不是名字检查）。

这个脚本抓出「引用了本文件未定义的函数」与「赋值给未定义变量」两种情况。

用法：
  py -3 tools/check_art.py
"""
import os
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART_FILES = [
    os.path.join(ROOT, 'shared', 'art.js'),
    os.path.join(ROOT, 'shared', 'art.animals.js'),
    os.path.join(ROOT, 'shared', 'art.transport.js'),
]

# JS 内置 / 本文件依赖的外部名字
BUILTIN = {
    'if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'typeof',
    'console', 'Math', 'Object', 'Array', 'String', 'Number', 'JSON', 'Date',
    'cos', 'sin', 'floor', 'warn', 'error', 'log',
}
# parts.js 提供的图元（PH.Parts.*）
PARTS_API = {
    'circle', 'ellipse', 'rect', 'path', 'poly', 'g', 'star', 'heart', 'cloud',
    'leaf', 'flower', 'eye', 'smile', 'blush', 'pipe', 'pipeSource', 'pipeTarget',
    'wire', 'gear', 'motor', 'bulb', 'battery', 'silhouette', 'theme', 'sw',
    'ensureDefs',
}


def main():
    bad = 0
    for path in ART_FILES:
        if not os.path.exists(path):
            continue
        name = os.path.basename(path)
        src = open(path, encoding='utf-8').read()
        bad += check_file(name, src)
    if bad:
        return 1
    print('\n全部图形库检查通过 ✓')
    return 0


def check_file(name, src):
    defined = set(re.findall(r'function (\w+)\s*\(', src))
    defined |= set(re.findall(r'\bvar (\w+)\s*=', src))
    for m in re.finditer(r'\(([^)]*)\)\s*=>', src):
        for p in m.group(1).split(','):
            p = p.strip()
            if re.fullmatch(r'\w+', p):
                defined.add(p)

    # 排除 SVG 属性值里的「伪调用」：transform="translate(...)"、url(#id)
    # 这类字符串里的名字不是函数调用，误报会淹没真问题
    src_clean = re.sub(r'(?:transform|fill|stroke|clip-path)\s*=\s*"[^"]*"', '""', src)
    # 注释里的内容也不是调用（例：/* 出租车的格子纹理（url(#chk) 需要这个定义） */）
    src_clean = re.sub(r'/\*[\s\S]*?\*/', '', src_clean)
    src_clean = re.sub(r'(?m)//.*$', '', src_clean)
    called = set(re.findall(r'(?<![.\w])([a-z]\w*)\s*\(', src_clean))
    unknown = sorted(c for c in called
                     if c not in defined
                     and c not in BUILTIN
                     and c not in PARTS_API)

    assigned = set(re.findall(r'=\s*([a-z]\w*)\s*;', src))
    unknown_assign = sorted(a for a in assigned
                            if a not in defined
                            and a not in BUILTIN
                            and a not in PARTS_API)

    # 说明：第三类「裸标识符」（var _x = undefinedFn;）误报太多
    # （null、SVG 属性名 cx/cy/stroke 都会被算进去），得不偿失，故不做。
    # 前两类已覆盖实际发生过的 bug。

    print(f'{name}: {len(defined)} 个定义，{len(called)} 个调用点')
    bad = 0
    if unknown:
        bad += len(unknown)
        print(f'\n✗ [{name}] 引用了本文件未定义的函数（会导致整个文件中断）：')
        for u in unknown:
            lines = [i + 1 for i, l in enumerate(src.split('\n')) if re.search(r'(?<![.\w])' + u + r'\s*\(', l)]
            print(f'   {u}  (行 {", ".join(map(str, lines[:4]))})')
    if unknown_assign:
        bad += len(unknown_assign)
        print(f'\n✗ [{name}] 赋值给未定义的函数（ReferenceError）：')
        for u in unknown_assign:
            lines = [i + 1 for i, l in enumerate(src.split('\n')) if re.search(r'=\s*' + u + r'\s*;', l)]
            print(f'   {u}  (行 {", ".join(map(str, lines[:4]))})')
    return bad


if __name__ == '__main__':
    sys.exit(main())
