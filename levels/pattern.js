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
  }
]);
