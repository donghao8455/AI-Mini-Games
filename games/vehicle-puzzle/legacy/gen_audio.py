# -*- coding: utf-8 -*-
"""生成交通工具拼拼乐全套配音 mp3（edge-tts 云端合成，童声风格）"""
import asyncio, sys, os
sys.stdout.reconfigure(encoding='utf-8')
import edge_tts

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio')
os.makedirs(OUT, exist_ok=True)

VOICE = "zh-CN-XiaoyiNeural"      # 活泼童声（Cartoon/Novel 风格）
RATE = "+12%"                     # 语速稍快更孩子气
PITCH = "+15Hz"                   # 音调偏高更童声

TASKS = [
    # (文件名, 台词)
    ("encourage_01.mp3", "太棒啦！"),
    ("encourage_02.mp3", "放得真好～"),
    ("encourage_03.mp3", "你真厉害！"),
    ("encourage_04.mp3", "哇，答对咯！"),
    ("encourage_05.mp3", "好棒呀小朋友！"),
    ("encourage_06.mp3", "继续加油！"),
    ("hint_voice.mp3", "放这里试试"),
    ("pass_car.mp3", "恭喜你，拼好小汽车啦！"),
    ("pass_taxi.mp3", "恭喜你，拼好出租车啦！"),
    ("pass_ship.mp3", "恭喜你，拼好轮船啦！"),
    ("pass_plane.mp3", "恭喜你，拼好飞机啦！"),
    ("pass_truck.mp3", "恭喜你，拼好消防车啦！"),
    ("pass_police.mp3", "恭喜你，拼好警车啦！"),
    ("pass_lorry.mp3", "恭喜你，拼好货车啦！"),
    ("intro_car.mp3", "小汽车可以载着我们出门游玩。"),
    ("intro_taxi.mp3", "出租车可以接送乘客去目的地。"),
    ("intro_ship.mp3", "轮船可以在大海上航行。"),
    ("intro_plane.mp3", "飞机可以带着大家在天上飞行。"),
    ("intro_truck.mp3", "消防车可以帮助消防员灭火救人。"),
    ("intro_police.mp3", "警车可以帮助警察叔叔维护秩序。"),
    ("intro_lorry.mp3", "货车可以运送很多货物。"),
    # 开场语（可选，进入关卡播放；与科普文件独立，也可删除）
    ("start_car.mp3", "我们来拼小汽车吧！"),
    ("start_taxi.mp3", "我们来拼出租车吧！"),
    ("start_ship.mp3", "我们来拼轮船吧！"),
]

async def gen():
    ok, fail = [], []
    for fn, text in TASKS:
        path = os.path.join(OUT, fn)
        try:
            c = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
            await c.save(path)
            size = os.path.getsize(path)
            if size < 200:
                fail.append((fn, f"too small {size}B"))
                os.remove(path)
            else:
                ok.append((fn, text, size))
        except Exception as e:
            fail.append((fn, str(e)[:80]))
    print(f"OK {len(ok)} / FAIL {len(fail)}")
    for fn, text, size in ok:
        print(f"  [ok] {fn:22s} {size//1024}KB  {text}")
    for fn, err in fail:
        print(f"  [FAIL] {fn}: {err}")

asyncio.run(gen())
