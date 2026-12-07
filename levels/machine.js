/* =====================================================================
 * levels/machine.js —— 机械传动类关卡（machine 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 * sockets：机器上的固定位置（虚线圈 = 待装）
 *   kind='motor'  电机（动力源，装上就带动齿轮）
 *   kind='gear'   齿轮轴座（可放齿轮）
 * gears：可拖拽的齿轮，r 是半径，teeth 是齿数
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "machine-gear",
    "pack": "machine",
    "group": "cause",
    "theme": "blue",
    "sticker": "gear",
    "anim": "sway",
    "title": { "zh": "装上齿轮", "en": "Fit the Gears" },
    "voice": {
      "name": { "zh": "装上齿轮", "en": "Fit the Gears" },
      "intro": { "zh": "把齿轮装到轴上，让机器动起来。", "en": "Put the gears on their axles and make the machine move." }
    },
    "sockets": [
      { "id": "m1", "kind": "motor", "x": 300, "y": 300, "r": 46, "label": { "zh": "电机", "en": "Motor" } },
      { "id": "s1", "kind": "gear", "x": 385, "y": 300, "r": 46 },
      { "id": "s2", "kind": "gear", "x": 468, "y": 300, "r": 46 }
    ],
    "gears": [
      { "id": "g1", "r": 59, "teeth": 10 },
      { "id": "g2", "r": 59, "teeth": 10 }
    ]
  },
  {
    "id": "machine-ladder",
    "pack": "machine",
    "group": "cause",
    "theme": "orange",
    "sticker": "gear",
    "anim": "hop",
    "title": { "zh": "转动的机器", "en": "The Spinning Machine" },
    "voice": {
      "name": { "zh": "转动的机器", "en": "The Spinning Machine" },
      "intro": { "zh": "齿轮要一个挨着一个咬合，才转得起来。", "en": "The gears need to mesh with each other to spin." }
    },
    "sockets": [
      { "id": "m1", "kind": "motor", "x": 250, "y": 330, "r": 43, "label": { "zh": "电机", "en": "Motor" } },
      { "id": "s1", "kind": "gear", "x": 329, "y": 330, "r": 43 },
      { "id": "s2", "kind": "gear", "x": 406, "y": 330, "r": 43 },
      { "id": "s3", "kind": "gear", "x": 483, "y": 330, "r": 43 }
    ],
    "gears": [
      { "id": "g1", "r": 55, "teeth": 9 },
      { "id": "g2", "r": 55, "teeth": 9 },
      { "id": "g3", "r": 55, "teeth": 9 }
    ]
  }
]);
