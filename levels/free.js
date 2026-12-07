/* =====================================================================
 * levels/free.js —— 自由创作类关卡（free 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "free-scene",
    "pack": "free",
    "group": "create",
    "theme": "purple",
    "sticker": "scene",
    "anim": "hop",
    "title": { "zh": "自由拼贴", "en": "Free Collage" },
    "voice": {
      "name": { "zh": "自由拼贴", "en": "Free Collage" },
      "intro": { "zh": "这里没有标准答案，你想怎么拼都可以。", "en": "There is no right answer here. Make it your own!" }
    },
    "board": { "x": 230, "y": 130, "w": 620, "h": 350 },
    "pieces": [
      { "id": "sun" },
      { "id": "cloud" },
      { "id": "tree" },
      { "id": "house" },
      { "id": "flower" }
    ]
  }
]);
