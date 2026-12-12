# -*- coding: utf-8 -*-
"""校验 levels/*.js 的数据完整性与素材引用

检查项：
  1. 每个文件的 registerAll 数组是合法 JSON
  2. 所有引用的图形 id 在 shared/art.js 的 items / register 里真实存在
  3. place 包：每个物品的 kind 必须能被某个 zone 接住（否则永远放不进去）
  4. seq 槽位：空槽的 accept 必须有对应候选物品
  5. count 区：候选同类物品数 >= need（否则放不满）
  6. 分组关卡数统计
"""
import json
import os
import re
import sys
from collections import defaultdict

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEVELS = os.path.join(ROOT, 'levels')
ART = os.path.join(ROOT, 'shared', 'art.js')


def load_levels():
    out = []
    for fn in sorted(os.listdir(LEVELS)):
        if not fn.endswith('.js'):
            continue
        src = open(os.path.join(LEVELS, fn), encoding='utf-8').read()
        m = re.search(r'PH\.Levels\.registerAll\(\s*(\[.*?\])\s*\)\s*;', src, re.S)
        if not m:
            continue
        try:
            out += json.loads(m.group(1))
        except json.JSONDecodeError as e:
            print(f'[JSON FAIL] {fn}: {e}')
    return out


def load_art():
    """读取所有 art 文件（与运行时 script 引入顺序一致）。

    图形分散在多个文件：art.js（基础）、art.transport.js（载具，迁移脚本生成）、
    art.animals.js（新增动物/物品）。校验必须读全部，否则误报「素材不存在」。
    """
    items, snaps = set(), set()
    art_dir = os.path.join(ROOT, 'shared')
    for fn in sorted(f for f in os.listdir(art_dir) if f.startswith('art') and f.endswith('.js')):
        src = open(os.path.join(art_dir, fn), encoding='utf-8').read()
        # art.js: PH.Art.items = {...};   其余文件: PH.Art.addItems({...});
        for pat in (r'PH\.Art\.items\s*=\s*\{(.*?)\n  \};',
                    r'PH\.Art\.addItems\(\s*\{(.*?)\n  \}\s*\);'):
            m = re.search(pat, src, re.S)
            if m:
                items |= set(re.findall(r'([A-Za-z_]\w*):\s*\[\w+,\s*\'\w+\'\]', m.group(1)))
        snaps |= set(re.findall(r"register\('(snap-[\w-]+)'", src))
        snaps |= set(re.findall(r"register\('(transport-[\w-]+)'", src))
    return items, snaps


def main():
    levels = load_levels()
    items, snaps = load_art()
    problems = []

    for lv in levels:
        lid = lv.get('id', '?')
        pack = lv.get('pack')

        # 素材引用
        if pack == 'snap':
            if lv.get('art') not in snaps:
                problems.append(f'{lid}: snap 图形未注册 → {lv.get("art")}')
        if pack == 'sense':
            for o in [lv.get('target')] + list(lv.get('options', [])):
                if o and o not in items:
                    problems.append(f'{lid}: 候选素材不存在 → {o}')
            if lv.get('mode') == 'emotion' and lv.get('scene') not in items:
                problems.append(f'{lid}: 情境素材不存在 → {lv.get("scene")}')
        if pack == 'free':
            for p in lv.get('pieces', []):
                a = p.get('art') or p.get('id')
                if a not in items:
                    problems.append(f'{lid}: 拼贴素材不存在 → {a}')
        if pack == 'link':
            if not lv.get('source') or not lv.get('target'):
                problems.append(f'{lid}: link 缺少 source/target')
        if pack == 'machine':
            if not lv.get('sockets') or not lv.get('gears'):
                problems.append(f'{lid}: machine 缺少 sockets/gears')

        if pack != 'place':
            continue

        zones = lv.get('zones', [])
        cands = lv.get('items', [])
        cand_kinds = {c.get('kind') or c.get('id') for c in cands}
        cand_by_kind = defaultdict(int)
        for c in cands:
            cand_by_kind[c.get('kind') or c.get('id')] += 1

        for z in zones:
            ztype = z.get('type', 'bin')
            if ztype == 'bin':
                # 该区 accept 的每类，都要有对应候选物品
                for k in z.get('accept', []):
                    if k not in cand_kinds:
                        problems.append(f'{lid}/{z["id"]}: 分类区要接 {k}，但候选里没有')
                # 每个候选物品都得有区能接
                for k in cand_kinds:
                    if not any(k in z.get('accept', []) for z in zones if z.get('type', 'bin') == 'bin'):
                        problems.append(f'{lid}: 候选 {k} 没有任何分类区能接')
            elif ztype == 'count':
                need = z.get('need', 0)
                # 同类候选必须多于 need：孩子要能数到点、然后停手
                for k in z.get('accept', []):
                    if cand_by_kind.get(k, 0) < need:
                        problems.append(f'{lid}/{z["id"]}: 要 {need} 个 {k}，候选只有 {cand_by_kind.get(k, 0)} 个')
            elif ztype == 'seq':
                for s in z.get('slots', []):
                    if s.get('item'):
                        continue
                    acc = s.get('accept', [])
                    if not acc:
                        problems.append(f'{lid}/{s.get("slotId")}: 空槽没有 accept')
                    for k in acc:
                        if k not in cand_kinds:
                            problems.append(f'{lid}/{s.get("slotId")}: 空槽要 {k}，但候选里没有')

    # 分组统计
    groups = defaultdict(list)
    for lv in levels:
        groups[lv.get('group')].append(lv)
    print('分组关卡数：')
    for g in sorted(groups):
        n = len(groups[g])
        flag = '✓' if n >= 6 else f'✗ 还差 {6 - n}'
        print(f'  {g:12s} {n:>3d}  {flag}')
    print(f'\n总计 {len(levels)} 关 / {len(groups)} 分组')

    if problems:
        print(f'\n发现 {len(problems)} 个问题：')
        for p in problems:
            print('  ✗', p)
        return 1
    print('\n校验通过 ✓')
    return 0


if __name__ == '__main__':
    sys.exit(main())
