/* =====================================================================
 * levels/count.js —— 数量配对类关卡（place 机制包，zone.type = 'count'）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 * 数量区：区里要放满 need 个同类物品；countArt 指定区里显示的小图标。
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "count-apple",
    "pack": "place",
    "group": "count",
    "theme": "green",
    "sticker": "count",
    "anim": "hop",
    "title": { "zh": "数一数", "en": "Count Them" },
    "voice": {
      "name": { "zh": "数一数", "en": "Count Them" },
      "intro": { "zh": "数一数要放几个，把苹果放进篮子里。", "en": "Count how many, then put the apples in the basket." }
    },
    "zones": [
      {
        "id": "basket",
        "type": "count",
        "x": 540,
        "y": 300,
        "w": 250,
        "h": 230,
        "need": 3,
        "countArt": "apple",
        "label": { "zh": "苹果篮子", "en": "Apple Basket" },
        "accept": ["apple"]
      }
    ],
    "items": [
      { "id": "a1", "kind": "apple", "art": "apple" },
      { "id": "a2", "kind": "apple", "art": "apple" },
      { "id": "a3", "kind": "apple", "art": "apple" },
      { "id": "a4", "kind": "apple", "art": "apple" }
    ]
  },
  {
    "id": "count-fish",
    "pack": "place",
    "group": "count",
    "theme": "blue",
    "sticker": "count",
    "anim": "float",
    "title": { "zh": "喂小鱼", "en": "Feed the Fish" },
    "voice": {
      "name": { "zh": "喂小鱼", "en": "Feed the Fish" },
      "intro": { "zh": "小鱼肚子饿了，数数要喂几条小鱼。", "en": "The fish are hungry. Count how many fish to feed." }
    },
    "zones": [
      {
        "id": "pond",
        "type": "count",
        "x": 540,
        "y": 300,
        "w": 250,
        "h": 230,
        "need": 4,
        "countArt": "fish",
        "label": { "zh": "小池塘", "en": "Pond" },
        "accept": ["fish"]
      }
    ],
    "items": [
      { "id": "f1", "kind": "fish", "art": "fish" },
      { "id": "f2", "kind": "fish", "art": "fish" },
      { "id": "f3", "kind": "fish", "art": "fish" },
      { "id": "f4", "kind": "fish", "art": "fish" },
      { "id": "f5", "kind": "fish", "art": "fish" }
    ]
  }
]);
