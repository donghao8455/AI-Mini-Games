/* =====================================================================
 * levels/animal.js —— 动物拼装类关卡（snap 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 * 每个关卡的图形定义在 shared/art.js 里注册（snap-<id>），
 * parts 的坐标即拼好后的最终位置。
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "snap-cat",
    "pack": "snap",
    "group": "animal",
    "art": "snap-cat",
    "theme": "orange",
    "sticker": "cat",
    "anim": "hop",
    "title": { "zh": "拼小猫", "en": "Build a Cat" },
    "voice": {
      "name": { "zh": "小猫", "en": "cat" },
      "intro": { "zh": "喵～小猫的耳朵竖起来，长长的尾巴轻轻摇。", "en": "Meow! The cat has pointy ears and a long tail." }
    }
  },
  {
    "id": "snap-dog",
    "pack": "snap",
    "group": "animal",
    "art": "snap-dog",
    "theme": "purple",
    "sticker": "dog",
    "anim": "sway",
    "title": { "zh": "拼小狗", "en": "Build a Dog" },
    "voice": {
      "name": { "zh": "小狗", "en": "dog" },
      "intro": { "zh": "汪汪！小狗的耳朵垂在两边，尾巴摇个不停。", "en": "Woof! The dog has floppy ears and a wagging tail." }
    }
  },
  {
    "id": "snap-rabbit",
    "pack": "snap",
    "group": "animal",
    "art": "snap-rabbit",
    "theme": "pink",
    "sticker": "rabbit",
    "anim": "float",
    "title": { "zh": "拼小兔", "en": "Build a Rabbit" },
    "voice": {
      "name": { "zh": "小兔", "en": "rabbit" },
      "intro": { "zh": "小兔子的耳朵长长的，跳起来蹦蹦跳。", "en": "The rabbit has long ears and hops around." }
    }
  },
  {
    "id": "snap-bird",
    "pack": "snap",
    "group": "animal",
    "art": "snap-bird",
    "theme": "cyan",
    "sticker": "bird",
    "anim": "sway",
    "title": { "zh": "拼小鸟", "en": "Build a Bird" },
    "voice": {
      "name": { "zh": "小鸟", "en": "bird" },
      "intro": { "zh": "小鸟有尖尖的嘴巴，扑棱棱地扇翅膀。", "en": "The bird has a pointed beak and flappy wings." }
    }
  },
  {
    "id": "snap-butterfly",
    "pack": "snap",
    "group": "animal",
    "art": "snap-butterfly",
    "theme": "yellow",
    "sticker": "butterfly",
    "anim": "float",
    "title": { "zh": "拼蝴蝶", "en": "Build a Butterfly" },
    "voice": {
      "name": { "zh": "蝴蝶", "en": "butterfly" },
      "intro": { "zh": "蝴蝶有两对花翅膀，在花丛里飞来飞去。", "en": "The butterfly has two pairs of pretty wings." }
    }
  },
  {
    "id": "snap-frog",
    "pack": "snap",
    "group": "animal",
    "art": "snap-frog",
    "theme": "green",
    "sticker": "frog",
    "anim": "hop",
    "title": { "zh": "拼青蛙", "en": "Build a Frog" },
    "voice": {
      "name": { "zh": "青蛙", "en": "frog" },
      "intro": { "zh": "青蛙的眼睛鼓鼓的，跳起来扑通扑通。", "en": "The frog has big round eyes and hops." }
    }
  },
  {
    "id": "snap-turtle",
    "pack": "snap",
    "group": "animal",
    "art": "snap-turtle",
    "theme": "green",
    "sticker": "turtle",
    "anim": "sway",
    "title": { "zh": "拼小乌龟", "en": "Build a Turtle" },
    "voice": {
      "name": { "zh": "小乌龟", "en": "turtle" },
      "intro": { "zh": "小乌龟背着圆圆的硬壳，伸出脑袋慢慢爬。", "en": "The turtle carries a round shell and pokes out its head." }
    }
  }
]);
