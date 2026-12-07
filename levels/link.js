/* =====================================================================
 * levels/link.js —— 连通 / 因果类关卡（link 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 * pipes 里每一项是一段管子（或电线）的接口方向：N 北 / S 南 / E 东 / W 西
 * variant：'pipe'（默认，管道接水） / 'wire'（电线接通，电池→灯泡）
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "link-water",
    "pack": "link",
    "group": "cause",
    "theme": "orange",
    "sticker": "pipe",
    "anim": "sway",
    "title": { "zh": "接通水管", "en": "Connect the Pipe" },
    "voice": {
      "name": { "zh": "接通水管", "en": "Connect the Pipe" },
      "intro": { "zh": "把管子接起来，水就能一路流到花盆啦。", "en": "Connect the pipes and the water will flow to the flower." }
    },
    "grid": { "cols": 4, "rows": 3, "cell": 110, "x": 320, "y": 139 },
    "source": { "r": 2, "c": 0, "dir": "E" },
    "target": { "r": 1, "c": 3, "dir": "W" },
    "pipes": ["WN", "SE", "EW"]
  },
  {
    "id": "link-light",
    "pack": "link",
    "group": "cause",
    "theme": "yellow",
    "variant": "wire",
    "sticker": "light",
    "anim": "hop",
    "title": { "zh": "让灯亮起来", "en": "Light the Bulb" },
    "voice": {
      "name": { "zh": "让灯亮起来", "en": "Light the Bulb" },
      "intro": { "zh": "把电线接好，电流跑到灯泡，小灯就亮啦。", "en": "Connect the wires so the electricity reaches the bulb." }
    },
    "grid": { "cols": 4, "rows": 3, "cell": 110, "x": 320, "y": 139 },
    "source": { "r": 2, "c": 0, "dir": "E", "kind": "battery" },
    "target": { "r": 1, "c": 3, "dir": "W", "kind": "bulb" },
    "pipes": ["WN", "SE", "EW"]
  }
]);
