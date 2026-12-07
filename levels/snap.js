/* =====================================================================
 * levels/snap.js —— 吸附拼装类关卡（snap 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "snap-whale",
    "pack": "snap",
    "group": "animal",
    "art": "snap-whale",
    "theme": "blue",
    "sticker": "whale",
    "anim": "float",
    "title": { "zh": "拼小鲸鱼", "en": "Build a Whale" },
    "voice": {
      "name": { "zh": "小鲸鱼", "en": "whale" },
      "intro": { "zh": "鲸鱼住在海里，它用尾巴轻轻摆动往前游。", "en": "Whales live in the sea and swim with their tails." }
    }
  }
]);
