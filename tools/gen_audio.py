# -*- coding: utf-8 -*-
"""拼拼乐大厅语音生成器（edge-tts 云端合成）

设计要点（A+B 方案）
  A = 通用语复用：所有关卡共用一条 pass_generic（恭喜你，拼好啦！）
  B = 名称按需生成：每关只按需生成 name_<levelId>（物体名称）与 intro_<levelId>（轻科普）
  → 语音文件数从「每关 2 条」降为「每关 1～2 条」，且文案只在关卡数据里维护一份

输入：levels/*.js（严格 JSON 兼容，便于本脚本直接解析）
输出：
  shared/audio/            公共语音 + 音效（全部玩法共用）
  games/vehicle-puzzle/audio/ 关卡语音

用法：
  py -3 tools/gen_audio.py            # 只补缺失的文件
  py -3 tools/gen_audio.py --force    # 全部重新生成
  py -3 tools/gen_audio.py --list     # 只列出将要生成的文件
"""
import asyncio
import json
import os
import re
import shutil
import sys

sys.stdout.reconfigure(encoding='utf-8')
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEVELS_DIR = os.path.join(ROOT, 'levels')
SHARED_AUDIO = os.path.join(ROOT, 'shared', 'audio')
GAME_AUDIO = os.path.join(ROOT, 'games', 'vehicle-puzzle', 'audio')
# 老游戏（已冻结，单文件版）目录：公共音效的备份来源
LEGACY_AUDIO = os.path.join(ROOT, 'games', 'vehicle-puzzle', 'legacy', 'audio')

ZH_VOICE = 'zh-CN-XiaoyiNeural'      # 活泼童声
EN_VOICE = 'en-US-AnaNeural'         # 英文童声
ZH_RATE, ZH_PITCH = '+12%', '+15Hz'
EN_RATE, EN_PITCH = '+6%', '+10Hz'

# 公共语音（全部关卡共用）——(基本名, 中文, 英文)
PUBLIC_VOICE = [
    ('encourage_01', '太棒啦！', 'Great job!'),
    ('encourage_02', '放得真好～', 'Nice placement!'),
    ('encourage_03', '你真厉害！', 'You are amazing!'),
    ('encourage_04', '哇，答对咯！', 'Wow, you got it!'),
    ('encourage_05', '好棒呀小朋友！', 'Well done, superstar!'),
    ('encourage_06', '继续加油！', 'Keep it up!'),
    ('hint_voice', '放这里试试', 'Try putting it here'),
    ('pass_generic', '恭喜你，拼好啦！', 'Yay! You built it!'),
]
# 从 vehicle-puzzle 复制过来的公共音效（无语言，不参与合成）
PUBLIC_SFX = ['sound_click.mp3', 'sound_attach.mp3', 'sound_hint.mp3', 'sound_complete.mp3']


def parse_levels():
    """从 levels/*.js 中解析 PH.Levels.registerAll([...]) 里的 JSON 数组"""
    levels = []
    if not os.path.isdir(LEVELS_DIR):
        return levels
    for fn in sorted(os.listdir(LEVELS_DIR)):
        if not fn.endswith('.js'):
            continue
        path = os.path.join(LEVELS_DIR, fn)
        with open(path, encoding='utf-8') as f:
            src = f.read()
        m = re.search(r'PH\.Levels\.registerAll\(\s*(\[.*?\])\s*\)\s*;', src, re.S)
        if not m:
            # groups.js 用的是 PH.Groups.registerAll，不是关卡数据，跳过
            continue
        try:
            data = json.loads(m.group(1))
        except json.JSONDecodeError as e:
            print(f'[FAIL] {fn} 不是合法 JSON：{e}')
            continue
        levels.extend(data)
    return levels


def collect_tasks(levels):
    """产出 (输出目录, 文件名, 台词, 语言, 音色, 语速, 音调)"""
    tasks = []
    for base, zh, en in PUBLIC_VOICE:
        tasks.append((SHARED_AUDIO, base + '.mp3', zh, 'zh', ZH_VOICE, ZH_RATE, ZH_PITCH))
        tasks.append((SHARED_AUDIO, base + '_en.mp3', en, 'en', EN_VOICE, EN_RATE, EN_PITCH))
    for lv in levels:
        lid = str(lv.get('id', '')).replace('-', '_')
        v = lv.get('voice') or {}
        if v.get('name'):
            name = v['name']
            tasks.append((GAME_AUDIO, f'name_{lid}.mp3', name.get('zh', ''), 'zh', ZH_VOICE, ZH_RATE, ZH_PITCH))
            tasks.append((GAME_AUDIO, f'name_{lid}_en.mp3', name.get('en', ''), 'en', EN_VOICE, EN_RATE, EN_PITCH))
        if v.get('intro'):
            intro = v['intro']
            tasks.append((GAME_AUDIO, f'intro_{lid}.mp3', intro.get('zh', ''), 'zh', ZH_VOICE, ZH_RATE, ZH_PITCH))
            tasks.append((GAME_AUDIO, f'intro_{lid}_en.mp3', intro.get('en', ''), 'en', EN_VOICE, EN_RATE, EN_PITCH))
    return tasks


def copy_sfx():
    ok = 0
    os.makedirs(SHARED_AUDIO, exist_ok=True)
    for fn in PUBLIC_SFX:
        src = os.path.join(LEGACY_AUDIO, fn)
        dst = os.path.join(SHARED_AUDIO, fn)
        if os.path.exists(src) and not os.path.exists(dst):
            shutil.copyfile(src, dst)
            ok += 1
    if ok:
        print(f'[sfx] 复制公共音效 {ok} 个 → {os.path.relpath(SHARED_AUDIO, ROOT)}')
    return ok


async def synth(path, text, voice, rate, pitch):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await c.save(path)


async def run(force=False, list_only=False):
    levels = parse_levels()
    print(f'[levels] 解析到 {len(levels)} 个关卡：' + ', '.join(l.get('id', '?') for l in levels))
    tasks = collect_tasks(levels)
    if list_only:
        print(f'[plan] 共 {len(tasks)} 条语音')
        for d, fn, text, lang, *_ in tasks:
            print(f'  {lang}  {os.path.relpath(d, ROOT)}/{fn}  ← {text}')
        return
    copy_sfx()
    ok, fail, skip = 0, 0, 0
    for d, fn, text, lang, voice, rate, pitch in tasks:
        if not text:
            continue
        os.makedirs(d, exist_ok=True)
        path = os.path.join(d, fn)
        if os.path.exists(path) and not force:
            skip += 1
            continue
        try:
            await synth(path, text, voice, rate, pitch)
            size = os.path.getsize(path)
            if size < 200:
                fail += 1
                os.remove(path)
                print(f'  [FAIL] {fn}: 文件过小 {size}B')
            else:
                ok += 1
                print(f'  [ok] {fn:26s} {size // 1024:4d}KB  {lang}  {text}')
        except Exception as e:
            fail += 1
            print(f'  [FAIL] {fn}: {str(e)[:100]}')
    print(f'\n生成 {ok} / 跳过 {skip} / 失败 {fail}（共 {len(tasks)}）')
    if fail:
        sys.exit(1)


if __name__ == '__main__':
    force = '--force' in sys.argv
    list_only = '--list' in sys.argv
    asyncio.run(run(force=force, list_only=list_only))
