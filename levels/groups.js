/* =====================================================================
 * levels/groups.js —— 玩法分组（门户分组入口）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 * ===================================================================== */
PH.Groups.registerAll([
  {
    "id": "transport",
    "pack": "snap",
    "theme": "yellow",
    "title": { "zh": "交通工具", "en": "Vehicles" },
    "preview": "transport-car"
  },
  {
    "id": "animal",
    "pack": "snap",
    "theme": "blue",
    "title": { "zh": "动物拼装", "en": "Animal Build" },
    "preview": "snap-whale"
  },
  {
    "id": "logic",
    "pack": "place",
    "theme": "green",
    "title": { "zh": "分类小站", "en": "Sorting Stop" }
  },
  {
    "id": "pattern",
    "pack": "place",
    "theme": "purple",
    "title": { "zh": "找规律", "en": "Find the Pattern" },
    "preview": "pattern-abab"
  },
  {
    "id": "count",
    "pack": "place",
    "theme": "blue",
    "title": { "zh": "数一数", "en": "Count Them" },
    "preview": "count-apple"
  },
  {
    "id": "observe",
    "pack": "sense",
    "theme": "yellow",
    "title": { "zh": "影子配对", "en": "Shadow Match" }
  },
  {
    "id": "body",
    "pack": "sense",
    "theme": "orange",
    "title": { "zh": "身体情绪", "en": "Body & Feelings" },
    "preview": "emotion-rain"
  },
  {
    "id": "cause",
    "pack": "link",
    "theme": "orange",
    "title": { "zh": "接通水管", "en": "Connect the Pipe" }
  },
  {
    "id": "create",
    "pack": "free",
    "theme": "purple",
    "title": { "zh": "自由拼贴", "en": "Free Collage" }
  }
]);
