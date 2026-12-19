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
  },
  {
    "id": "count-duck",
    "pack": "place",
    "group": "count",
    "theme": "yellow",
    "sticker": "count",
    "anim": "float",
    "title": { "zh": "数小鸭", "en": "Count the Ducks" },
    "voice": {
      "name": { "zh": "数小鸭", "en": "Count the Ducks" },
      "intro": { "zh": "池塘里游来小鸭子，数数看要接住几只。", "en": "Ducks are swimming over. Count how many to welcome in." }
    },
    "zones": [
      {
        "id": "pond",
        "type": "count",
        "x": 540,
        "y": 300,
        "w": 250,
        "h": 230,
        "need": 5,
        "countArt": "duck",
        "label": { "zh": "小池塘", "en": "Pond" },
        "accept": ["duck"]
      }
    ],
    "items": [
      { "id": "d1", "kind": "duck", "art": "duck" },
      { "id": "d2", "kind": "duck", "art": "duck" },
      { "id": "d3", "kind": "duck", "art": "duck" },
      { "id": "d4", "kind": "duck", "art": "duck" },
      { "id": "d5", "kind": "duck", "art": "duck" },
      { "id": "d6", "kind": "duck", "art": "duck" }
    ]
  },
  {
    "id": "count-star",
    "pack": "place",
    "group": "count",
    "theme": "purple",
    "sticker": "count",
    "anim": "hop",
    "title": { "zh": "数星星", "en": "Count the Stars" },
    "voice": {
      "name": { "zh": "数星星", "en": "Count the Stars" },
      "intro": { "zh": "天上有好多小星星，数一数要摘几颗。", "en": "So many stars up there. Count how many to pick." }
    },
    "zones": [
      {
        "id": "sky",
        "type": "count",
        "x": 540,
        "y": 300,
        "w": 250,
        "h": 230,
        "need": 4,
        "countArt": "star",
        "label": { "zh": "小夜空", "en": "Night Sky" },
        "accept": ["star"]
      }
    ],
    "items": [
      { "id": "s1", "kind": "star", "art": "star" },
      { "id": "s2", "kind": "star", "art": "star" },
      { "id": "s3", "kind": "star", "art": "star" },
      { "id": "s4", "kind": "star", "art": "star" },
      { "id": "s5", "kind": "star", "art": "star" }
    ]
  },
  {
    "id": "count-butterfly",
    "pack": "place",
    "group": "count",
    "theme": "pink",
    "sticker": "count",
    "anim": "sway",
    "title": { "zh": "数蝴蝶", "en": "Count the Butterflies" },
    "voice": {
      "name": { "zh": "数蝴蝶", "en": "Count the Butterflies" },
      "intro": { "zh": "蝴蝶飞进花园啦，数数看有几只。", "en": "Butterflies flew into the garden. Count them." }
    },
    "zones": [
      {
        "id": "garden",
        "type": "count",
        "x": 540,
        "y": 300,
        "w": 250,
        "h": 230,
        "need": 3,
        "countArt": "butterfly",
        "label": { "zh": "小花园", "en": "Garden" },
        "accept": ["butterfly"]
      }
    ],
    "items": [
      { "id": "b1", "kind": "butterfly", "art": "butterfly" },
      { "id": "b2", "kind": "butterfly", "art": "butterfly" },
      { "id": "b3", "kind": "butterfly", "art": "butterfly" },
      { "id": "b4", "kind": "butterfly", "art": "butterfly" }
    ]
  },
  {
    "id": "count-grape",
    "pack": "place",
    "group": "count",
    "theme": "green",
    "sticker": "count",
    "anim": "hop",
    "title": { "zh": "数葡萄", "en": "Count the Grapes" },
    "voice": {
      "name": { "zh": "数葡萄", "en": "Count the Grapes" },
      "intro": { "zh": "藤上的葡萄圆滚滚，数数要摘多少颗。", "en": "Round grapes on the vine. Count how many to pick." }
    },
    "zones": [
      {
        "id": "basket",
        "type": "count",
        "x": 540,
        "y": 300,
        "w": 250,
        "h": 230,
        "need": 6,
        "countArt": "grape",
        "label": { "zh": "小篮子", "en": "Basket" },
        "accept": ["grape"]
      }
    ],
    "items": [
      { "id": "g1", "kind": "grape", "art": "grape" },
      { "id": "g2", "kind": "grape", "art": "grape" },
      { "id": "g3", "kind": "grape", "art": "grape" },
      { "id": "g4", "kind": "grape", "art": "grape" },
      { "id": "g5", "kind": "grape", "art": "grape" },
      { "id": "g6", "kind": "grape", "art": "grape" },
      { "id": "g7", "kind": "grape", "art": "grape" }
    ]
  },
  {
    "id": "count-fruit-pair",
    "pack": "place",
    "group": "count",
    "theme": "orange",
    "sticker": "count",
    "anim": "sway",
    "title": { "zh": "两个水果篮", "en": "Two Fruit Baskets" },
    "voice": {
      "name": { "zh": "两个水果篮", "en": "Two Fruit Baskets" },
      "intro": { "zh": "这边放两个苹果，那边放三根香蕉，两个篮子都要放够哦。", "en": "Put two apples here and three bananas there. Fill both baskets!" }
    },
    "zones": [
      { "id": "apples", "type": "count", "x": 370, "y": 300, "w": 240, "h": 230, "need": 2, "countArt": "apple", "label": { "zh": "两个苹果", "en": "Two Apples" }, "accept": ["apple"] },
      { "id": "bananas", "type": "count", "x": 710, "y": 300, "w": 240, "h": 230, "need": 3, "countArt": "banana", "label": { "zh": "三根香蕉", "en": "Three Bananas" }, "accept": ["banana"] }
    ],
    "items": [
      { "id": "a1", "kind": "apple", "art": "apple" },
      { "id": "a2", "kind": "apple", "art": "apple" },
      { "id": "a3", "kind": "apple", "art": "apple" },
      { "id": "b1", "kind": "banana", "art": "banana" },
      { "id": "b2", "kind": "banana", "art": "banana" },
      { "id": "b3", "kind": "banana", "art": "banana" },
      { "id": "b4", "kind": "banana", "art": "banana" }
    ]
  }
]);
