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
  },
  {
    "id": "sense-shadow-bird",
    "pack": "sense",
    "group": "observe",
    "theme": "cyan",
    "sticker": "shadow",
    "anim": "sway",
    "title": { "zh": "谁的影子", "en": "Whose Shadow" },
    "voice": {
      "name": { "zh": "谁的影子", "en": "Whose Shadow" },
      "intro": { "zh": "尖尖的嘴巴，小小的翅膀，是谁的影子呀？", "en": "A pointy beak and little wings. Whose shadow is it?" }
    },
    "target": "bird",
    "options": ["bird", "fish", "cat"],
    "prompt": { "zh": "谁的影子呢？", "en": "Whose shadow is this?" }
  },
  {
    "id": "sense-shadow-frog",
    "pack": "sense",
    "group": "observe",
    "theme": "green",
    "sticker": "shadow",
    "anim": "hop",
    "title": { "zh": "胖胖的影子", "en": "The Round Shadow" },
    "voice": {
      "name": { "zh": "胖胖的影子", "en": "The Round Shadow" },
      "intro": { "zh": "鼓着眼睛，蹦蹦跳的，是谁的影子呀？", "en": "Big eyes and it hops. Whose shadow is this?" }
    },
    "target": "frog",
    "options": ["frog", "rabbit", "ball"],
    "prompt": { "zh": "这是谁的影子？", "en": "Whose shadow is this?" }
  },
  {
    "id": "sense-shadow-flower",
    "pack": "sense",
    "group": "observe",
    "theme": "pink",
    "sticker": "shadow",
    "anim": "float",
    "title": { "zh": "花花的影子", "en": "The Flower Shadow" },
    "voice": {
      "name": { "zh": "花花的影子", "en": "The Flower Shadow" },
      "intro": { "zh": "有花瓣，有叶子，是什么的影子呀？", "en": "It has petals and a leaf. What is it?" }
    },
    "target": "flower",
    "options": ["flower", "star", "ball"],
    "prompt": { "zh": "这是什么的影子？", "en": "What is this the shadow of?" }
  },
  {
    "id": "sense-shadow-bus",
    "pack": "sense",
    "group": "observe",
    "theme": "purple",
    "sticker": "shadow",
    "anim": "sway",
    "title": { "zh": "轮子的影子", "en": "The Wheel Shadow" },
    "voice": {
      "name": { "zh": "轮子的影子", "en": "The Wheel Shadow" },
      "intro": { "zh": "方方的大身子，下面有两个轮子，是什么呀？", "en": "A long body with two wheels. What is it?" }
    },
    "target": "bus",
    "options": ["bus", "miniCar", "book"],
    "prompt": { "zh": "这是什么车的影子？", "en": "Which vehicle is this?" }
  },
  {
    "id": "sense-shadow-umbrella",
    "pack": "sense",
    "group": "observe",
    "theme": "orange",
    "sticker": "shadow",
    "anim": "hop",
    "title": { "zh": "挡雨的影子", "en": "The Rain Shadow" },
    "voice": {
      "name": { "zh": "挡雨的影子", "en": "The Rain Shadow" },
      "intro": { "zh": "撑开像一朵花，地上还有个小钩子，是什么呀？", "en": "It opens like a flower with a little hook below." }
    },
    "target": "umbrella",
    "options": ["umbrella", "kite", "cup"],
    "prompt": { "zh": "这是什么物的影子？", "en": "What is this the shadow of?" }
  },
  {
    "id": "sense-shadow-elephant",
    "pack": "sense",
    "group": "observe",
    "theme": "blue",
    "sticker": "shadow",
    "anim": "sway",
    "title": { "zh": "长鼻子的影子", "en": "The Long Trunk Shadow" },
    "voice": {
      "name": { "zh": "长鼻子的影子", "en": "The Long Trunk Shadow" },
      "intro": { "zh": "大大的耳朵，长长的鼻子，是谁的影子呀？", "en": "Big ears and a long trunk. Whose shadow is it?" }
    },
    "target": "elephant",
    "options": ["elephant", "rabbit", "bus"],
    "prompt": { "zh": "这是谁的影子？", "en": "Whose shadow is this?" }
  },
  {
    "id": "sense-shadow-panda",
    "pack": "sense",
    "group": "observe",
    "theme": "green",
    "sticker": "shadow",
    "anim": "hop",
    "title": { "zh": "圆耳朵的影子", "en": "The Round Ears Shadow" },
    "voice": {
      "name": { "zh": "圆耳朵的影子", "en": "The Round Ears Shadow" },
      "intro": { "zh": "圆圆的脑袋上长着两只圆耳朵，是谁呀？", "en": "Two round ears sit on a round head. Who is it?" }
    },
    "target": "panda",
    "options": ["panda", "penguin", "cat"],
    "prompt": { "zh": "这是谁的影子？", "en": "Whose shadow is this?" }
  },
  {
    "id": "sense-shadow-penguin",
    "pack": "sense",
    "group": "observe",
    "theme": "cyan",
    "sticker": "shadow",
    "anim": "float",
    "title": { "zh": "摇摇摆摆的影子", "en": "The Waddling Shadow" },
    "voice": {
      "name": { "zh": "摇摇摆摆的影子", "en": "The Waddling Shadow" },
      "intro": { "zh": "尖尖的嘴巴，胖胖的身体，走起路来摇摇摆摆。", "en": "A pointy beak and a round body. It waddles as it walks." }
    },
    "target": "penguin",
    "options": ["penguin", "bird", "elephant"],
    "prompt": { "zh": "这是谁的影子？", "en": "Whose shadow is this?" }
  }
]);
