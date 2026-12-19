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
  },
  {
    "id": "link-up",
    "pack": "link",
    "group": "cause",
    "theme": "blue",
    "sticker": "pipe",
    "anim": "hop",
    "title": { "zh": "往上送水", "en": "Send It Up" },
    "voice": {
      "name": { "zh": "往上送水", "en": "Send It Up" },
      "intro": { "zh": "这一次水要往上流，想办法把它送到高处。", "en": "This time the water has to go up. Find a way!" }
    },
    "grid": { "cols": 4, "rows": 3, "cell": 110, "x": 320, "y": 139 },
    "source": { "r": 2, "c": 0, "dir": "E" },
    "target": { "r": 0, "c": 3, "dir": "W" },
    "pipes": ["EW", "NS", "WN", "SE"]
  },
  {
    "id": "link-wire-snail",
    "pack": "link",
    "group": "cause",
    "theme": "green",
    "variant": "wire",
    "sticker": "light",
    "anim": "sway",
    "title": { "zh": "蜗牛回家", "en": "Light for the Snail" },
    "voice": {
      "name": { "zh": "蜗牛回家", "en": "Light for the Snail" },
      "intro": { "zh": "蜗牛怕黑，快把小灯接亮送它回家。", "en": "The snail is scared of the dark. Light the way home!" }
    },
    "grid": { "cols": 4, "rows": 4, "cell": 100, "x": 330, "y": 139 },
    "source": { "r": 3, "c": 0, "dir": "N", "kind": "battery" },
    "target": { "r": 3, "c": 3, "dir": "W", "kind": "bulb" },
    "pipes": ["EW", "ES", "NE", "SW"]
  },
  {
    "id": "link-zigzag",
    "pack": "link",
    "group": "cause",
    "theme": "cyan",
    "sticker": "pipe",
    "anim": "float",
    "title": { "zh": "转弯的水管", "en": "The Turning Pipes" },
    "voice": {
      "name": { "zh": "转弯的水管", "en": "The Turning Pipes" },
      "intro": { "zh": "水管要转两个弯，才能把水源和高处的花盆接起来。", "en": "The pipes need to turn twice to bring water to the flower." }
    },
    "grid": { "cols": 4, "rows": 4, "cell": 100, "x": 330, "y": 139 },
    "source": { "r": 3, "c": 0, "dir": "E" },
    "target": { "r": 1, "c": 3, "dir": "W" },
    "pipes": ["WN", "NS", "SE", "EW"]
  }
]);
