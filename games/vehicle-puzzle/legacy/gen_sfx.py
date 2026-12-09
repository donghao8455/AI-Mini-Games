# -*- coding: utf-8 -*-
"""合成游戏音效 mp3（纯 Python 正弦叠加 + LAME 编码，柔和、无爆音）"""
import math, struct, os, sys
sys.stdout.reconfigure(encoding='utf-8')
import lameenc

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audio')
os.makedirs(OUT, exist_ok=True)

def env(i, n, attack=0.015, release=0.25):
    """攻击-释放包络，首尾静音过渡防爆音"""
    a = min(1.0, i / (SR * attack)) if attack > 0 else 1.0
    r = min(1.0, (n - i) / (SR * release)) if release > 0 else 1.0
    return a * r

def tone(freq, dur, vol=0.5, delay=0.0, decay=None):
    """单个柔和正弦音（decay>0 时指数衰减）"""
    n = int(SR * (dur + delay))
    seg = []
    for i in range(n):
        t = i / SR
        if t < delay: seg.append(0.0); continue
        td = t - delay
        d = math.exp(-td * decay) if decay else 1.0
        v = math.sin(2 * math.pi * freq * td) * vol * d * env(i - int(SR * delay), int(SR * dur))
        seg.append(v)
    return seg

def mix(*segs):
    n = max(len(s) for s in segs)
    out = [0.0] * n
    for s in segs:
        for i, v in enumerate(s):
            out[i] += v
    peak = max(abs(v) for v in out) or 1.0
    if peak > 0.9: out = [v * 0.9 / peak for v in out]
    return out

def save_mp3(samples, name, gain=0.8):
    pcm = struct.pack('<' + 'h' * len(samples), *[int(max(-1, min(1, v * gain)) * 32767) for v in samples])
    enc = lameenc.Encoder()
    enc.set_bit_rate(128); enc.set_in_sample_rate(SR); enc.set_channels(1); enc.set_quality(2)
    data = enc.encode(pcm) + enc.flush()
    with open(os.path.join(OUT, name), 'wb') as f:
        f.write(data)
    print(f"  [ok] {name:22s} {len(data)//1024}KB  {len(samples)/SR:.2f}s")

print("生成音效：")

# 吸附叮咚：大三和弦琶音（C6-E6-G6），柔亮上行
save_mp3(mix(
    tone(1046.5, 0.38, 0.34, 0.00, decay=6),
    tone(1318.5, 0.38, 0.30, 0.09, decay=6),
    tone(1568.0, 0.50, 0.30, 0.18, decay=5),
), 'sound_attach.mp3')

# 通关庆祝：五声音阶上行旋律 + 低八度铺底，欢快
melody = [(523.3, 0.00), (659.3, 0.14), (784.0, 0.28), (1046.5, 0.42), (784.0, 0.60), (1046.5, 0.74), (1318.5, 0.88)]
segs = [tone(f, 0.42, 0.30, d, decay=4) for f, d in melody]
segs += [tone(f / 2, 0.42, 0.14, d, decay=3) for f, d in melody]
save_mp3(mix(*segs), 'sound_complete.mp3')

# 按钮点击：短促柔和高音
save_mp3(tone(880, 0.09, 0.5, 0, decay=30), 'sound_click.mp3')

# 提示音：两音上行（A5→D6），清柔召唤
save_mp3(mix(
    tone(880.0, 0.34, 0.32, 0.00, decay=5),
    tone(1174.7, 0.44, 0.30, 0.16, decay=4),
), 'sound_hint.mp3')

print("完成。")
