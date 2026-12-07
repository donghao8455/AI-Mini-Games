/* =====================================================================
 * levels/place.js —— 区域投放类关卡（place 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "place-sort",
    "pack": "place",
    "group": "logic",
    "theme": "green",
    "sticker": "sort",
    "anim": "hop",
    "title": { "zh": "分类小站", "en": "Sorting Stop" },
    "voice": {
      "name": { "zh": "分类小站", "en": "Sorting Stop" },
      "intro": { "zh": "想一想，这个东西该住进哪个篮子呢？", "en": "Think about it. Which basket does this one belong to?" }
    },
    "zones": [
      { "id": "fruit", "type": "bin", "x": 350, "y": 300, "w": 150, "h": 180, "label": { "zh": "水果", "en": "Fruit" }, "accept": ["apple", "banana"] },
      { "id": "animal", "type": "bin", "x": 540, "y": 300, "w": 150, "h": 180, "label": { "zh": "动物", "en": "Animals" }, "accept": ["cat", "fish"] },
      { "id": "vehicle", "type": "bin", "x": 730, "y": 300, "w": 150, "h": 180, "label": { "zh": "交通工具", "en": "Vehicles" }, "accept": ["miniCar", "bus"] }
    ],
    "items": [
      { "id": "apple" },
      { "id": "banana" },
      { "id": "cat" },
      { "id": "fish" },
      { "id": "miniCar" },
      { "id": "bus" }
    ]
  }
]);
