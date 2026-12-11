# -*- coding: utf-8 -*-
"""验证 link 机制包的关卡是否真的可解

link 包（packs/link.js）的连通规则：
  - 源(source) 与 终点(target) 固定，各自带一个方向
  - 玩家把管道放进其余格子，管道的 dirs 决定它朝哪几个方向开口
  - 从源开始广搜：a 格有方向 d，且 b 格（相邻）有方向 OPP[d]，则两格连通
  - 终点被连上 → 通关

这个脚本按同一规则穷举所有摆放方式，确认每个 link 关卡至少有一个解。
这样新增关卡时不会出现「摆不出解」的关卡。

用法：
  py -3 tools/check_link.py            # 校验 levels/ 下所有 link 关卡
  py -3 tools/check_link.py --solve XX  # 打印某关卡的解
"""
import json
import os
import re
import sys
from itertools import combinations, permutations

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEVELS = os.path.join(ROOT, 'levels')

OPP = {'N': 'S', 'S': 'N', 'E': 'W', 'W': 'E'}
DIRS = {'N': (-1, 0), 'S': (1, 0), 'E': (0, 1), 'W': (0, -1)}


def load_levels():
    out = []
    for fn in sorted(os.listdir(LEVELS)):
        if not fn.endswith('.js'):
            continue
        src = open(os.path.join(LEVELS, fn), encoding='utf-8').read()
        m = re.search(r'PH\.Levels\.registerAll\(\s*(\[.*?\])\s*\)\s*;', src, re.S)
        if m:
            try:
                out += json.loads(m.group(1))
            except json.JSONDecodeError:
                pass
    return out


def solvable(grid, src, tgt, assign):
    rows, cols = grid['rows'], grid['cols']

    def dirs_at(r, c):
        if (r, c) == (src['r'], src['c']):
            return src['dir']
        if (r, c) == (tgt['r'], tgt['c']):
            return tgt['dir']
        return assign.get((r, c), '')

    seen = {(src['r'], src['c'])}
    q = [(src['r'], src['c'])]
    while q:
        r, c = q.pop(0)
        for d, (dr, dc) in DIRS.items():
            nr, nc = r + dr, c + dc
            if not (0 <= nr < rows and 0 <= nc < cols):
                continue
            if (nr, nc) in seen:
                continue
            if d not in dirs_at(r, c):
                continue
            if OPP[d] not in dirs_at(nr, nc):
                continue
            seen.add((nr, nc))
            q.append((nr, nc))
    return (tgt['r'], tgt['c']) in seen


def solve(grid, src, tgt, pipes, limit=3):
    """穷举摆放方式，返回前 limit 个解"""
    rows, cols = grid['rows'], grid['cols']
    cells = [(r, c) for r in range(rows) for c in range(cols)
             if (r, c) not in [(src['r'], src['c']), (tgt['r'], tgt['c'])]]
    n = len(pipes)
    if n > len(cells):
        return []
    sols = []
    for combo in combinations(cells, n):
        for perm in permutations(pipes):
            assign = dict(zip(combo, perm))
            if solvable(grid, src, tgt, assign):
                sols.append(assign)
                if len(sols) >= limit:
                    return sols
    return sols


def main():
    levels = load_levels()
    links = [l for l in levels if l.get('pack') == 'link']
    args = sys.argv[1:]

    if '--solve' in args:
        i = args.index('--solve')
        target = args[i + 1]
        lv = next((l for l in links if l['id'] == target), None)
        if not lv:
            print('找不到关卡', target)
            return 1
        grid = lv.get('grid') or {'cols': 4, 'rows': 3, 'cell': 110, 'x': 320, 'y': 139}
        sols = solve(grid, lv['source'], lv['target'], lv.get('pipes', []), limit=5)
        print(f'{target}: {len(sols)} 组解（最多列 5 个）')
        for s in sols:
            print('  ', {k: v for k, v in sorted(s.items())})
        return 0

    bad = 0
    for lv in links:
        grid = lv.get('grid') or {'cols': 4, 'rows': 3, 'cell': 110, 'x': 320, 'y': 139}
        sols = solve(grid, lv['source'], lv['target'], lv.get('pipes', []), limit=1)
        ok = len(sols) > 0
        if not ok:
            bad += 1
        print(f"{'✓' if ok else '✗'} {lv['id']:18s} pipes={lv.get('pipes')} "
              f"src=({lv['source']['r']},{lv['source']['c']})→tgt=({lv['target']['r']},{lv['target']['c']})"
              + (f"  解例: {sols[0]}" if sols else '  无解！'))
    print(f'\n{len(links)} 个 link 关卡，{bad} 个无解')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
