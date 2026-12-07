/* =====================================================================
 * levels/sense.js —— 感官 / 视觉推理类关卡（sense 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "sense-shadow",
    "pack": "sense",
    "group": "observe",
    "theme": "yellow",
    "sticker": "shadow",
    "anim": "hop",
    "title": { "zh": "影子配对", "en": "Shadow Match" },
    "voice": {
      "name": { "zh": "影子配对", "en": "Shadow Match" },
      "intro": { "zh": "影子把原形藏起来啦，看一看就能认出来。", "en": "The shadow hides the shape. Can you tell which one it is?" }
    },
    "target": "cat",
    "options": ["cat", "dog", "miniCar"],
    "prompt": { "zh": "哪个是它的影子呢？", "en": "Which one is its shadow?" }
  }
]);
