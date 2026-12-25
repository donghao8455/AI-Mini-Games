/* =====================================================================
 * levels/transport.js —— 交通工具类关卡（snap 机制包）
 * 纯 JSON 兼容数据：tools/gen_audio.py 会直接解析本目录下的 *.js
 *
 * 这 7 关原属独立的单文件游戏 games/vehicle-puzzle/（已冻结），
 * 2026-12-09 迁入新壳：
 *   - 图形定义 → shared/art.transport.js（由 tools/migrate_transport.py 从老游戏提取）
 *   - 关卡数据 → 本文件
 *   - 语音 → 沿用老游戏已生成的 mp3（老 pass_/intro_ 文件名 → 新 name_/intro_ 约定）
 *
 * art 字段指向 shared/art.js 注册的图形 id（transport-car 等）。
 * 坐标系与老游戏完全一致（art 坐标即最终位置），拼装手感不变。
 * transport-excavator 为后续新增的轮式挖掘机（矢量 + AI 插画），不属于老游戏迁移。
 * ===================================================================== */
PH.Levels.registerAll([
  {
    "id": "transport-car",
    "pack": "snap",
    "group": "transport",
    "art": "transport-car",
    "theme": "yellow",
    "sticker": "car",
    "anim": "hop",
    "title": { "zh": "拼小汽车", "en": "Build a Car" },
    "voice": {
      "name": { "zh": "小汽车", "en": "Little Car" },
      "intro": { "zh": "小汽车可以载着我们出门游玩。", "en": "A little car takes us out to play." }
    }
  },
  {
    "id": "transport-taxi",
    "pack": "snap",
    "group": "transport",
    "art": "transport-taxi",
    "theme": "yellow",
    "sticker": "taxi",
    "anim": "hop",
    "title": { "zh": "拼出租车", "en": "Build a Taxi" },
    "voice": {
      "name": { "zh": "出租车", "en": "Taxi" },
      "intro": { "zh": "出租车可以接送乘客去目的地。", "en": "A taxi takes passengers where they want to go." }
    }
  },
  {
    "id": "transport-ship",
    "pack": "snap",
    "group": "transport",
    "art": "transport-ship",
    "theme": "blue",
    "sticker": "ship",
    "anim": "float",
    "title": { "zh": "拼轮船", "en": "Build a Ship" },
    "voice": {
      "name": { "zh": "轮船", "en": "Ship" },
      "intro": { "zh": "轮船可以在大海上航行。", "en": "A ship sails across the sea." }
    }
  },
  {
    "id": "transport-plane",
    "pack": "snap",
    "group": "transport",
    "art": "transport-plane",
    "theme": "cyan",
    "sticker": "plane",
    "anim": "float",
    "title": { "zh": "拼飞机", "en": "Build an Airplane" },
    "voice": {
      "name": { "zh": "飞机", "en": "Airplane" },
      "intro": { "zh": "飞机可以带着大家在天上飞行。", "en": "An airplane carries everyone in the sky." }
    }
  },
  {
    "id": "transport-truck",
    "pack": "snap",
    "group": "transport",
    "art": "transport-truck",
    "theme": "red",
    "sticker": "truck",
    "anim": "sway",
    "title": { "zh": "拼消防车", "en": "Build a Fire Truck" },
    "voice": {
      "name": { "zh": "消防车", "en": "Fire Truck" },
      "intro": { "zh": "消防车可以帮助消防员灭火救人。", "en": "A fire truck helps firefighters put out fires." }
    }
  },
  {
    "id": "transport-police",
    "pack": "snap",
    "group": "transport",
    "art": "transport-police",
    "theme": "blue",
    "sticker": "police",
    "anim": "sway",
    "title": { "zh": "拼警车", "en": "Build a Police Car" },
    "voice": {
      "name": { "zh": "警车", "en": "Police Car" },
      "intro": { "zh": "警车可以帮助警察叔叔维护秩序。", "en": "A police car helps officers keep order." }
    }
  },
  {
    "id": "transport-lorry",
    "pack": "snap",
    "group": "transport",
    "art": "transport-lorry",
    "theme": "orange",
    "sticker": "lorry",
    "anim": "drive",
    "title": { "zh": "拼货车", "en": "Build a Cargo Truck" },
    "voice": {
      "name": { "zh": "货车", "en": "Cargo Truck" },
      "intro": { "zh": "货车可以运送很多货物。", "en": "A cargo truck carries lots of goods." }
    }
  },
  {
    "id": "transport-excavator",
    "pack": "snap",
    "group": "transport",
    "art": "transport-excavator",
    "theme": "yellow",
    "sticker": "excavator",
    "anim": "drive",
    "title": { "zh": "拼挖掘机", "en": "Build an Excavator" },
    "voice": {
      "name": { "zh": "挖掘机", "en": "Excavator" },
      "intro": { "zh": "带轮子的挖掘机有大大的铲斗，可以挖土装车。", "en": "A wheeled excavator uses its big bucket to dig and load soil." }
    }
  }
]);
