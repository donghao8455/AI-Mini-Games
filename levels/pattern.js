/* =====================================================================
 * levels/pattern.js —— 规律补全类关卡（place 机制包，zone.type = 'seq'）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 * 序列槽 slots[]：有 item 的是已给出的图案（固定），
 *                 没有 item 的是空槽（显示 ?），accept 声明该槽该放哪一类。
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "pattern-abab",
    "pack": "place",
    "group": "pattern",
    "theme": "purple",
    "sticker": "pattern",
    "anim": "hop",
    "title": { "zh": "找规律", "en": "Find the Pattern" },
    "voice": {
      "name": { "zh": "找规律", "en": "Find the Pattern" },
      "intro": { "zh": "看一看前面是怎么排的，猜猜最后该放哪一个。", "en": "Look at how they are lined up. What comes next?" }
    },
    "zones": [
      {
        "id": "row1",
        "type": "seq",
        "x": 540,
        "y": 300,
        "h": 190,
        "label": { "zh": "红黄红黄……下一个是谁？", "en": "Red, yellow, red, yellow..." },
        "slots": [
          { "slotId": "s1", "x": 250, "y": 300, "item": "apple", "accept": ["apple"] },
          { "slotId": "s2", "x": 395, "y": 300, "item": "lemon", "accept": ["lemon"] },
          { "slotId": "s3", "x": 540, "y": 300, "item": "apple", "accept": ["apple"] },
          { "slotId": "s4", "x": 685, "y": 300, "item": "lemon", "accept": ["lemon"] },
          { "slotId": "s5", "x": 830, "y": 300, "accept": ["apple"] }
        ]
      }
    ],
    "items": [
      { "id": "cand-apple", "kind": "apple", "art": "apple" },
      { "id": "cand-lemon", "kind": "lemon", "art": "lemon" },
      { "id": "cand-berry", "kind": "berry", "art": "berry" }
    ]
  },
  {
    "id": "pattern-aabb",
    "pack": "place",
    "group": "pattern",
    "theme": "cyan",
    "sticker": "pattern",
    "anim": "sway",
    "title": { "zh": "接着排", "en": "Keep the Pattern" },
    "voice": {
      "name": { "zh": "接着排", "en": "Keep the Pattern" },
      "intro": { "zh": "它们两个两个一组，找出规律就很简单。", "en": "They come in twos. Find the rule and it gets easy." }
    },
    "zones": [
      {
        "id": "row1",
        "type": "seq",
        "x": 540,
        "y": 300,
        "h": 190,
        "label": { "zh": "圆圆方方，圆圆方方……", "en": "Round, square, round, square..." },
        "slots": [
          { "slotId": "s1", "x": 250, "y": 300, "item": "dot", "accept": ["dot"] },
          { "slotId": "s2", "x": 395, "y": 300, "item": "square", "accept": ["square"] },
          { "slotId": "s3", "x": 540, "y": 300, "item": "dot", "accept": ["dot"] },
          { "slotId": "s4", "x": 685, "y": 300, "item": "square", "accept": ["square"] },
          { "slotId": "s5", "x": 830, "y": 300, "accept": ["dot"] }
        ]
      }
    ],
    "items": [
      { "id": "cand-dot", "kind": "dot", "art": "dot" },
      { "id": "cand-square", "kind": "square", "art": "square" },
      { "id": "cand-heart", "kind": "heart", "art": "heart" }
    ]
  },
  {
    "id": "pattern-abc",
    "pack": "place",
    "group": "pattern",
    "theme": "pink",
    "sticker": "pattern",
    "anim": "float",
    "title": { "zh": "三个一组", "en": "Three in a Row" },
    "voice": {
      "name": { "zh": "三个一组", "en": "Three in a Row" },
      "intro": { "zh": "三个三个地重复，找出下一组该是什么。", "en": "They repeat in threes. What comes in the next group?" }
    },
    "zones": [
      {
        "id": "row1",
        "type": "seq",
        "x": 540,
        "y": 300,
        "h": 190,
        "label": { "zh": "苹果柠檬草莓，苹果柠檬……", "en": "Apple, lemon, berry, apple, lemon..." },
        "slots": [
          { "slotId": "s1", "x": 250, "y": 300, "item": "apple", "accept": ["apple"] },
          { "slotId": "s2", "x": 395, "y": 300, "item": "lemon", "accept": ["lemon"] },
          { "slotId": "s3", "x": 540, "y": 300, "item": "berry", "accept": ["berry"] },
          { "slotId": "s4", "x": 685, "y": 300, "item": "apple", "accept": ["apple"] },
          { "slotId": "s5", "x": 830, "y": 300, "accept": ["berry"] }
        ]
      }
    ],
    "items": [
      { "id": "cand-apple", "kind": "apple", "art": "apple" },
      { "id": "cand-lemon", "kind": "lemon", "art": "lemon" },
      { "id": "cand-berry", "kind": "berry", "art": "berry" }
    ]
  },
  {
    "id": "pattern-animal",
    "pack": "place",
    "group": "pattern",
    "theme": "green",
    "sticker": "pattern",
    "anim": "hop",
    "title": { "zh": "动物排队", "en": "Animal Line" },
    "voice": {
      "name": { "zh": "动物排队", "en": "Animal Line" },
      "intro": { "zh": "小猫、小狗、小猫、小狗……下一个是谁呀？", "en": "Cat, dog, cat, dog... who comes next?" }
    },
    "zones": [
      {
        "id": "row1",
        "type": "seq",
        "x": 540,
        "y": 300,
        "h": 190,
        "label": { "zh": "猫狗猫狗……下一个是谁？", "en": "Cat, dog, cat, dog..." },
        "slots": [
          { "slotId": "s1", "x": 250, "y": 300, "item": "cat", "accept": ["cat"] },
          { "slotId": "s2", "x": 395, "y": 300, "item": "dog", "accept": ["dog"] },
          { "slotId": "s3", "x": 540, "y": 300, "item": "cat", "accept": ["cat"] },
          { "slotId": "s4", "x": 685, "y": 300, "item": "dog", "accept": ["dog"] },
          { "slotId": "s5", "x": 830, "y": 300, "accept": ["cat"] }
        ]
      }
    ],
    "items": [
      { "id": "cand-cat", "kind": "cat", "art": "cat" },
      { "id": "cand-dog", "kind": "dog", "art": "dog" },
      { "id": "cand-duck", "kind": "duck", "art": "duck" }
    ]
  },
  {
    "id": "pattern-grow",
    "pack": "place",
    "group": "pattern",
    "theme": "orange",
    "sticker": "pattern",
    "anim": "sway",
    "title": { "zh": "越变越大", "en": "Growing Bigger" },
    "voice": {
      "name": { "zh": "越变越大", "en": "Growing Bigger" },
      "intro": { "zh": "一个比一个大，最后应该放最大的那个。", "en": "Each one is bigger. The last should be the biggest." }
    },
    "zones": [
      {
        "id": "row1",
        "type": "seq",
        "x": 540,
        "y": 300,
        "h": 190,
        "label": { "zh": "小圆、中圆、大圆……", "en": "Small, middle, big..." },
        "slots": [
          { "slotId": "s1", "x": 250, "y": 300, "item": "dot", "accept": ["dot"] },
          { "slotId": "s2", "x": 395, "y": 300, "item": "ball", "accept": ["ball"] },
          { "slotId": "s3", "x": 540, "y": 300, "item": "moon", "accept": ["moon"] },
          { "slotId": "s4", "x": 685, "y": 300, "accept": ["sun"] }
        ]
      }
    ],
    "items": [
      { "id": "cand-dot", "kind": "dot", "art": "dot" },
      { "id": "cand-ball", "kind": "ball", "art": "ball" },
      { "id": "cand-moon", "kind": "moon", "art": "moon" },
      { "id": "cand-sun", "kind": "sun", "art": "sun" }
    ]
  },
  {
    "id": "pattern-color",
    "pack": "place",
    "group": "pattern",
    "theme": "yellow",
    "sticker": "pattern",
    "anim": "float",
    "title": { "zh": "换换颜色", "en": "Color Changes" },
    "voice": {
      "name": { "zh": "换换颜色", "en": "Color Changes" },
      "intro": { "zh": "红色、绿色、红色、绿色……下一个是什么颜色？", "en": "Red, green, red, green... what comes next?" }
    },
    "zones": [
      {
        "id": "row1",
        "type": "seq",
        "x": 540,
        "y": 300,
        "h": 190,
        "label": { "zh": "红绿红绿……下一个呢？", "en": "Red, green, red, green..." },
        "slots": [
          { "slotId": "s1", "x": 250, "y": 300, "item": "tomato", "accept": ["tomato"] },
          { "slotId": "s2", "x": 395, "y": 300, "item": "leaf", "accept": ["leaf"] },
          { "slotId": "s3", "x": 540, "y": 300, "item": "tomato", "accept": ["tomato"] },
          { "slotId": "s4", "x": 685, "y": 300, "item": "leaf", "accept": ["leaf"] },
          { "slotId": "s5", "x": 830, "y": 300, "accept": ["tomato"] }
        ]
      }
    ],
    "items": [
      { "id": "cand-tomato", "kind": "tomato", "art": "tomato" },
      { "id": "cand-leaf", "kind": "leaf", "art": "leaf" },
      { "id": "cand-grape", "kind": "grape", "art": "grape" }
    ]
  }
]);
