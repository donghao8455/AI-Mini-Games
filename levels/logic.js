/* =====================================================================
 * levels/logic.js —— 分类投放类关卡（place 机制包，zone.type = 'bin'）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 * 分类区（bin）：每个篮子有 accept 列表，列出它能接住哪几样东西。
 * 物品必须全部放进某个篮子才算通关，放错安静回位。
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
  },
  {
    "id": "logic-farm",
    "pack": "place",
    "group": "logic",
    "theme": "green",
    "sticker": "sort",
    "anim": "sway",
    "title": { "zh": "农场分一分", "en": "Farm Sort" },
    "voice": {
      "name": { "zh": "农场分一分", "en": "Farm Sort" },
      "intro": { "zh": "农场里有小动物，也有好吃的，分一分吧。", "en": "The farm has animals and food. Let's sort them." }
    },
    "zones": [
      { "id": "animals", "type": "bin", "x": 350, "y": 300, "w": 160, "h": 190, "label": { "zh": "小动物", "en": "Animals" }, "accept": ["duck", "rabbit", "pig"] },
      { "id": "food", "type": "bin", "x": 560, "y": 300, "w": 160, "h": 190, "label": { "zh": "好吃的", "en": "Food" }, "accept": ["carrot", "tomato", "egg"] }
    ],
    "items": [
      { "id": "duck" },
      { "id": "rabbit" },
      { "id": "pig" },
      { "id": "carrot" },
      { "id": "tomato" },
      { "id": "egg" }
    ]
  },
  {
    "id": "logic-sea",
    "pack": "place",
    "group": "logic",
    "theme": "cyan",
    "sticker": "sort",
    "anim": "float",
    "title": { "zh": "大海和陆地", "en": "Sea or Land" },
    "voice": {
      "name": { "zh": "大海和陆地", "en": "Sea or Land" },
      "intro": { "zh": "有的东西住在海里，有的住在陆地上。", "en": "Some things live in the sea, some live on land." }
    },
    "zones": [
      { "id": "sea", "type": "bin", "x": 360, "y": 300, "w": 160, "h": 190, "label": { "zh": "海里", "en": "Sea" }, "accept": ["fish", "submarine", "crab"] },
      { "id": "land", "type": "bin", "x": 570, "y": 300, "w": 160, "h": 190, "label": { "zh": "陆地上", "en": "Land" }, "accept": ["frog", "turtle", "snail"] }
    ],
    "items": [
      { "id": "fish" },
      { "id": "submarine" },
      { "id": "crab" },
      { "id": "frog" },
      { "id": "turtle" },
      { "id": "snail" }
    ]
  },
  {
    "id": "logic-sky",
    "pack": "place",
    "group": "logic",
    "theme": "blue",
    "sticker": "sort",
    "anim": "hop",
    "title": { "zh": "天空和地上", "en": "Sky or Ground" },
    "voice": {
      "name": { "zh": "天空和地上", "en": "Sky or Ground" },
      "intro": { "zh": "有的东西飞在天上，有的东西走在地上。", "en": "Some things fly in the sky, some walk on the ground." }
    },
    "zones": [
      { "id": "sky", "type": "bin", "x": 360, "y": 300, "w": 160, "h": 190, "label": { "zh": "天上", "en": "Sky" }, "accept": ["bird", "butterfly", "kite"] },
      { "id": "ground", "type": "bin", "x": 570, "y": 300, "w": 160, "h": 190, "label": { "zh": "地上", "en": "Ground" }, "accept": ["bus", "shoe", "book"] }
    ],
    "items": [
      { "id": "bird" },
      { "id": "butterfly" },
      { "id": "kite" },
      { "id": "bus" },
      { "id": "shoe" },
      { "id": "book" }
    ]
  },
  {
    "id": "logic-round",
    "pack": "place",
    "group": "logic",
    "theme": "purple",
    "sticker": "sort",
    "anim": "sway",
    "title": { "zh": "圆的和方的", "en": "Round or Square" },
    "voice": {
      "name": { "zh": "圆的和方的", "en": "Round or Square" },
      "intro": { "zh": "圆圆的放一边，方方的放另一边。", "en": "Round ones on one side, square ones on the other." }
    },
    "zones": [
      { "id": "round", "type": "bin", "x": 360, "y": 300, "w": 160, "h": 190, "label": { "zh": "圆圆的", "en": "Round" }, "accept": ["ball", "cookie", "moon"] },
      { "id": "square", "type": "bin", "x": 570, "y": 300, "w": 160, "h": 190, "label": { "zh": "方方的", "en": "Square" }, "accept": ["square", "book", "house"] }
    ],
    "items": [
      { "id": "ball" },
      { "id": "cookie" },
      { "id": "moon" },
      { "id": "square" },
      { "id": "book" },
      { "id": "house" }
    ]
  },
  {
    "id": "logic-warm",
    "pack": "place",
    "group": "logic",
    "theme": "orange",
    "sticker": "sort",
    "anim": "hop",
    "title": { "zh": "冷和热", "en": "Cold or Warm" },
    "voice": {
      "name": { "zh": "冷和热", "en": "Cold or Warm" },
      "intro": { "zh": "下雪天会冷，喝热汤会暖和。分一分吧。", "en": "Snow is cold, hot soup is warm. Let's sort them." }
    },
    "zones": [
      { "id": "cold", "type": "bin", "x": 360, "y": 300, "w": 160, "h": 190, "label": { "zh": "冷冷的", "en": "Cold" }, "accept": ["snowman", "raindrop", "iceCream"] },
      { "id": "warm", "type": "bin", "x": 570, "y": 300, "w": 160, "h": 190, "label": { "zh": "暖暖的", "en": "Warm" }, "accept": ["cup", "lamp", "sun"] }
    ],
    "items": [
      { "id": "snowman" },
      { "id": "raindrop" },
      { "id": "iceCream" },
      { "id": "cup" },
      { "id": "lamp" },
      { "id": "sun" }
    ]
  },
  {
    "id": "logic-animal-fruit",
    "pack": "place",
    "group": "logic",
    "theme": "pink",
    "sticker": "sort",
    "anim": "float",
    "title": { "zh": "动物和水果", "en": "Animals and Fruit" },
    "voice": {
      "name": { "zh": "动物和水果", "en": "Animals and Fruit" },
      "intro": { "zh": "大象、熊猫和企鹅是动物，梨、草莓和西瓜是水果。", "en": "Elephants, pandas and penguins are animals. Pears, strawberries and watermelons are fruit." }
    },
    "zones": [
      { "id": "animals", "type": "bin", "x": 360, "y": 300, "w": 180, "h": 190, "label": { "zh": "动物", "en": "Animals" }, "accept": ["elephant", "panda", "penguin"] },
      { "id": "fruit", "type": "bin", "x": 590, "y": 300, "w": 180, "h": 190, "label": { "zh": "水果", "en": "Fruit" }, "accept": ["pear", "strawberry", "watermelon"] }
    ],
    "items": [
      { "id": "elephant" },
      { "id": "panda" },
      { "id": "penguin" },
      { "id": "pear" },
      { "id": "strawberry" },
      { "id": "watermelon" }
    ]
  },
  {
    "id": "logic-food-objects",
    "pack": "place",
    "group": "logic",
    "theme": "yellow",
    "sticker": "sort",
    "anim": "hop",
    "title": { "zh": "吃的和用的", "en": "Food and Things" },
    "voice": {
      "name": { "zh": "吃的和用的", "en": "Food and Things" },
      "intro": { "zh": "蛋糕、饼干和鸡蛋可以吃，袜子、小鼓和闹钟各有用处。", "en": "Cake, cookies and eggs are food. Socks, drums and clocks have different uses." }
    },
    "zones": [
      { "id": "food", "type": "bin", "x": 360, "y": 300, "w": 180, "h": 190, "label": { "zh": "食物", "en": "Food" }, "accept": ["cake", "cookie", "egg"] },
      { "id": "objects", "type": "bin", "x": 590, "y": 300, "w": 180, "h": 190, "label": { "zh": "用品", "en": "Things" }, "accept": ["sock", "drum", "clock"] }
    ],
    "items": [
      { "id": "cake" },
      { "id": "cookie" },
      { "id": "egg" },
      { "id": "sock" },
      { "id": "drum" },
      { "id": "clock" }
    ]
  }
]);
