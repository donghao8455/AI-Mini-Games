/* =====================================================================
 * levels/body.js —— 身体与情绪类关卡（自我认知 + 情绪识别）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 *   snap-body        snap 包：拼出自己的身体（头 / 左右手 / 左右脚），认识身体结构
 *   emotion-*        sense 包 mode='emotion'：给情境，选对应表情
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "snap-body",
    "pack": "snap",
    "group": "body",
    "art": "snap-body",
    "theme": "orange",
    "sticker": "body",
    "anim": "sway",
    "title": { "zh": "拼出我自己", "en": "Build Me" },
    "voice": {
      "name": { "zh": "拼出我自己", "en": "Build Me" },
      "intro": { "zh": "看看你身上都有什么，把它们拼起来吧。", "en": "Look at your body. Let's put it all together." }
    }
  },
  {
    "id": "emotion-rain",
    "pack": "sense",
    "mode": "emotion",
    "group": "body",
    "theme": "blue",
    "sticker": "sad",
    "anim": "sway",
    "title": { "zh": "表情配对", "en": "How Do You Feel?" },
    "prompt": { "zh": "下雨了不能出去玩，宝宝心里是什么感觉？", "en": "It is raining and you cannot go out. How does the baby feel?" },
    "voice": {
      "name": { "zh": "表情配对", "en": "How Do You Feel?" },
      "intro": { "zh": "下雨了不能出去玩，宝宝心里是什么感觉呢？", "en": "It is raining and you cannot go out. How do you feel?" }
    },
    "scene": "rainy",
    "target": "faceSad",
    "options": ["faceSad", "faceHappy", "faceAngry", "faceSurprised"]
  },
  {
    "id": "emotion-gift",
    "pack": "sense",
    "mode": "emotion",
    "group": "body",
    "theme": "pink",
    "sticker": "happy",
    "anim": "hop",
    "title": { "zh": "收到礼物", "en": "A Present for You" },
    "prompt": { "zh": "打开礼物盒，是你最喜欢的玩具，是什么表情？", "en": "Open the present! What does the face look like?" },
    "voice": {
      "name": { "zh": "收到礼物", "en": "A Present for You" },
      "intro": { "zh": "打开礼物盒，里面有你最喜欢的玩具，是什么表情？", "en": "Open the present. What does your face look like?" }
    },
    "scene": "gift",
    "target": "faceHappy",
    "options": ["faceHappy", "faceSad", "faceSleepy", "faceAngry"]
  },
  {
    "id": "emotion-bed",
    "pack": "sense",
    "mode": "emotion",
    "group": "body",
    "theme": "purple",
    "sticker": "sleepy",
    "anim": "float",
    "title": { "zh": "该睡觉啦", "en": "Time for Bed" },
    "prompt": { "zh": "天黑了，要上小床睡觉啦，是什么表情？", "en": "It is dark. Time for bed. Which face is that?" },
    "voice": {
      "name": { "zh": "该睡觉啦", "en": "Time for Bed" },
      "intro": { "zh": "天黑了，要上小床睡觉啦，是什么表情？", "en": "It is dark outside. Time for bed. Which face is that?" }
    },
    "scene": "bed",
    "target": "faceSleepy",
    "options": ["faceSleepy", "faceHappy", "faceSad", "faceSurprised"]
  },
  {
    "id": "emotion-proud",
    "pack": "sense",
    "mode": "emotion",
    "group": "body",
    "theme": "yellow",
    "sticker": "surprised",
    "anim": "hop",
    "title": { "zh": "做到啦", "en": "You Did It!" },
    "prompt": { "zh": "哇！好漂亮的一颗小星星！是什么表情？", "en": "Wow! What a pretty little star! Which face is that?" },
    "voice": {
      "name": { "zh": "做到啦", "en": "You Did It!" },
      "intro": { "zh": "哇！好漂亮的一颗小星星！是什么表情？", "en": "Wow! What a pretty little star! Which face is that?" }
    },
    "scene": "star",
    "target": "faceSurprised",
    "options": ["faceSurprised", "faceSad", "faceSleepy", "faceAngry"]
  },
  {
    "id": "snap-face",
    "pack": "snap",
    "group": "body",
    "art": "snap-face",
    "theme": "pink",
    "sticker": "face",
    "anim": "hop",
    "title": { "zh": "拼出五官", "en": "Build a Face" },
    "voice": {
      "name": { "zh": "拼出五官", "en": "Build a Face" },
      "intro": { "zh": "眼睛、鼻子、嘴巴，合起来就是一张小脸啦。", "en": "Eyes, nose and mouth together make a face." }
    }
  }
]);
