/* =====================================================================
 * levels/free.js —— 自由创作类关卡（free 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 * 没有唯一答案：零件放到画布上任意位置都算「放对了」。
 * 完成后作品会存档，可以在收藏册里回看自己做的拼贴。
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
      "intro": { "zh": "没有标准答案，你想怎么拼都可以。", "en": "There is no right answer here. Make it your own!" }
    },
    "board": { "x": 230, "y": 130, "w": 620, "h": 350 },
    "pieces": [
      { "id": "sun" },
      { "id": "cloud" },
      { "id": "tree" },
      { "id": "house" },
      { "id": "flower" }
    ]
  },
  {
    "id": "free-space",
    "pack": "free",
    "group": "create",
    "theme": "blue",
    "sticker": "space",
    "anim": "float",
    "title": { "zh": "太空拼贴", "en": "Space Collage" },
    "voice": {
      "name": { "zh": "太空拼贴", "en": "Space Collage" },
      "intro": { "zh": "在星星中间画一个属于你的太空故事吧。", "en": "Make up your own space story among the stars." }
    },
    "board": { "x": 230, "y": 130, "w": 620, "h": 350 },
    "pieces": [
      { "id": "rocket" },
      { "id": "planet" },
      { "id": "star" },
      { "id": "bubble" },
      { "id": "cloud" }
    ]
  },
  {
    "id": "free-ocean",
    "pack": "free",
    "group": "create",
    "theme": "cyan",
    "sticker": "ocean",
    "anim": "sway",
    "title": { "zh": "海底拼贴", "en": "Ocean Collage" },
    "voice": {
      "name": { "zh": "海底拼贴", "en": "Ocean Collage" },
      "intro": { "zh": "海底有什么？由你来决定摆成什么样。", "en": "What lives under the sea? You decide how to arrange it." }
    },
    "board": { "x": 230, "y": 130, "w": 620, "h": 350 },
    "pieces": [
      { "id": "submarine" },
      { "id": "fish" },
      { "id": "seaweed" },
      { "id": "coral" },
      { "id": "bubble" }
    ]
  }
]);
