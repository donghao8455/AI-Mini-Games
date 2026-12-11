/* =====================================================================
 * shared/art.animals.js —— 新增图形库（动物拼装 + 分类/影子用物品）
 *
 * 画风全部用 parts.js 的图元拼装，保证与既有图形自动统一
 * （奶油马卡龙配色、粗线条、圆角、带高光渐变）。
 *
 * ⚠ 两类图形的坐标系不一样，别混用：
 *   1) snap 拼装类（base + parts）：坐标即拼好后的最终位置，
 *      可用画布范围 x 250~810、y 150~470
 *      （snap 的 viewBox 是 250 150 560 320，超出会被奖励页标题遮住，
 *        或在卡片预览 / 收藏册里被裁掉）
 *   2) items 类（以自身中心为原点）：由机制包按需定位，范围约 ±100
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};
  var P = PH.Parts;

  /* ================= 动物拼装（snap 包用） ================= */

  /* --- 小猫 --- */
  function catBody(T) {
    /* base 只画身体：头（含耳朵）/尾巴/爪子都是可拆零件，不能画在底座上 */
    return P.ellipse(540, 372, 118, 88, T.fill, T.line);
  }
  function catTail(T) {
    return P.path('M 644,404 Q 726,414 722,326 Q 708,368 658,362 Z', T.fill, T.line);
  }
  function catHead(T) {
    /* 耳朵先画（垫在头下面），尖端要明显伸出头的轮廓才看得出是猫耳 */
    return P.path('M 470,238 L 452,152 L 524,206 Z', T.fill, T.line) +
      P.path('M 610,238 L 628,152 L 556,206 Z', T.fill, T.line) +
      P.path('M 476,230 L 462,176 L 512,212 Z', '#FFB3C7', null, 0) +
      P.path('M 604,230 L 618,176 L 568,212 Z', '#FFB3C7', null, 0) +
      P.circle(540, 250, 82, T.fill, T.line) +
      P.eye(504, 236, 16, T.line) + P.eye(576, 236, 16, T.line) +
      P.path('M 534,266 L 546,266 L 540,276 Z', '#FF9A9A', T.line, 3) +
      P.path('M 540,276 Q 528,290 514,284 M 540,276 Q 552,290 566,284', null, T.line, 3.5) +
      P.blush(482, 264, 15, '#FFB3C7') + P.blush(598, 264, 15, '#FFB3C7');
  }
  function catPaw(T) {
    /* 前爪贴在身体左下角外侧，不压在身上 */
    return P.ellipse(410, 430, 36, 27, T.fill2, T.line) +
      P.path('M 393,418 L 393,432 M 410,414 L 410,430 M 427,418 L 427,432', null, T.line, 3);
  }

  /* --- 小狗 --- */
  function dogBody(T) {
    return P.ellipse(540, 354, 114, 84, T.fill, T.line);
  }
  function dogHead(T) {
    return P.circle(540, 226, 76, T.fill, T.line) +
      P.ellipse(452, 228, 25, 48, T.fill2, T.line) +
      P.ellipse(628, 228, 25, 48, T.fill2, T.line) +
      P.eye(507, 212, 15, T.line) + P.eye(573, 212, 15, T.line) +
      P.ellipse(540, 250, 23, 17, '#F2C9A0', T.line, 3.5) +
      P.path('M 540,254 Q 534,262 540,262 Q 546,262 540,254', null, T.line, 3);
  }
  function dogTail(T) {
    return P.path('M 646,334 Q 718,318 702,258 Q 690,300 652,302 Z', T.fill, T.line);
  }
  function dogLeg(T) {
    return P.rect(506, 408, 36, 58, 15, T.fill2, T.line);
  }

  /* --- 小兔 --- */
  function rabbitBody(T) {
    return P.ellipse(540, 388, 90, 68, T.fill, T.line) +
      P.ellipse(540, 408, 48, 40, T.fill2, null, 0);
  }
  function rabbitHead(T) {
    return P.circle(540, 276, 64, T.fill, T.line) +
      P.ellipse(508, 204, 18, 48, T.fill, T.line) +
      P.ellipse(572, 204, 18, 48, T.fill, T.line) +
      P.ellipse(508, 208, 8, 33, '#FFB3C7', null, 0) +
      P.ellipse(572, 208, 8, 33, '#FFB3C7', null, 0) +
      P.eye(516, 266, 13, T.line) + P.eye(564, 266, 13, T.line) +
      P.path('M 534,288 L 546,288 L 540,298 Z', '#FF9A9A', T.line, 3) +
      P.path('M 540,298 Q 528,310 516,304 M 540,298 Q 552,310 564,304', null, T.line, 3.5) +
      P.blush(498, 288, 12, '#FFB3C7') + P.blush(582, 288, 12, '#FFB3C7');
  }
  function rabbitFoot(T) {
    return P.ellipse(486, 440, 34, 20, T.fill2, T.line) +
      P.ellipse(594, 440, 34, 20, T.fill2, T.line);
  }

  /* --- 小鸟 --- */
  function birdBody(T) {
    /* base 只画身体：头/翅膀/尾羽都是可拆零件 */
    return P.ellipse(540, 356, 100, 78, T.fill, T.line);
  }
  function birdHead(T) {
    return P.circle(468, 244, 60, T.fill, T.line) +
      P.path('M 412,246 L 358,260 L 412,274 Z', '#FFB36B', T.line, 3.5) +
      P.eye(452, 230, 13, T.line) +
      P.blush(436, 258, 13, '#FFB3C7');
  }
  function birdWing(T) {
    /* 翅膀贴在身体中部偏上 */
    return P.path('M 488,316 Q 548,294 570,336 Q 538,366 488,348 Z', T.fill2, T.line);
  }
  function birdTail(T) {
    /* 尾羽从身体右后方伸出 */
    return P.path('M 620,322 Q 700,300 704,344 Q 692,376 628,364 Z', T.fill2, T.line);
  }

  /* --- 小龟 --- */
  function turtleShell(T) {
    return P.ellipse(540, 350, 138, 94, T.fill, T.line) +
      P.path('M 540,350 L 540,256 M 540,350 L 426,298 M 540,350 L 654,298 M 540,350 L 450,406 M 540,350 L 630,406', null, T.line, 3.5);
  }
  function turtleHead(T) {
    return P.circle(694, 268, 44, T.fill2, T.line) +
      P.eye(710, 256, 11, T.line) +
      P.path('M 730,280 Q 742,280 736,290', null, T.line, 3);
  }
  function turtleFoot(T) {
    return P.ellipse(456, 440, 40, 21, T.fill2, T.line) +
      P.ellipse(624, 440, 40, 21, T.fill2, T.line);
  }

  /* --- 蝴蝶 --- */
  function butterflyBody(T) {
    return P.path('M 540,290 C 496,218 386,208 372,282 C 360,350 470,368 540,336 Z', T.fill, T.line) +
      P.path('M 540,290 C 584,218 694,208 708,282 C 720,350 610,368 540,336 Z', T.fill2, T.line);
  }
  function butterflyHead(T) {
    return P.circle(540, 256, 30, T.line, null, 0) +
      P.path('M 522,234 Q 496,200 480,212 M 558,234 Q 584,200 600,212', null, T.line, 4) +
      P.circle(494, 208, 7, T.line, null, 0) + P.circle(586, 208, 7, T.line, null, 0);
  }
  function butterflySpot(T) {
    return P.circle(432, 282, 25, '#FFF1CE', null, 0) +
      P.circle(648, 282, 25, '#FFF1CE', null, 0);
  }

  /* --- 青蛙 --- */
  function frogBody(T) {
    return P.ellipse(540, 368, 126, 92, T.fill, T.line) +
      P.ellipse(540, 394, 72, 50, T.fill2, null, 0);
  }
  function frogHead(T) {
    return P.circle(540, 250, 76, T.fill, T.line) +
      P.circle(498, 202, 29, T.fill, T.line) + P.circle(582, 202, 29, T.fill, T.line) +
      P.eye(498, 200, 15, T.line) + P.eye(582, 200, 15, T.line) +
      P.path('M 488,266 Q 540,308 592,266', null, T.line, 5);
  }
  function frogFoot(T) {
    return P.path('M 434,436 L 398,460 M 434,436 L 434,466 M 434,436 L 468,462',
      null, T.line, 6) + P.path('M 646,436 L 682,460 M 646,436 L 646,466 M 646,436 L 612,462',
      null, T.line, 6);
  }

  /* --- 五官拼图（body 分组用） --- */
  function bodyFace(T) {
    var base = P.circle(540, 310, 148, T.fill, T.line);
    var parts = [
      { id: 'eyeL', name: '左眼睛', art: P.eye(488, 264, 26, T.line) },
      { id: 'eyeR', name: '右眼睛', art: P.eye(592, 264, 26, T.line) },
      { id: 'nose', name: '鼻子', art: P.path('M 540,294 Q 556,312 540,324 Q 524,312 540,294 Z', T.fill2, T.line, 3.5) },
      { id: 'mouth', name: '嘴巴', art: P.smile(540, 358, 44, T.line, 6) }
    ];
    return { base: base, parts: parts };
  }

  /* ================= 物品（items 类：分类 / 影子 / 数感用） ================= */
  function rabbitItem(T) {
    return P.ellipse(0, 14, 44, 36, T.fill, T.line) +
      P.circle(0, -32, 32, T.fill, T.line) +
      P.ellipse(-20, -62, 12, 34, T.fill, T.line) +
      P.ellipse(20, -62, 12, 34, T.fill, T.line) +
      P.eye(-12, -38, 9, T.line) + P.eye(12, -38, 9, T.line) +
      P.path('M -7,-24 L 7,-24 L 0,-16 Z', '#FF9A9A', T.line, 2.5);
  }
  function birdItem(T) {
    return P.ellipse(0, 10, 42, 34, T.fill, T.line) +
      P.circle(-24, -22, 28, T.fill, T.line) +
      P.path('M -48,-22 L -74,-14 L -48,-6 Z', '#FFB36B', T.line, 3) +
      P.eye(-32, -28, 9, T.line) +
      P.path('M 10,-4 Q 44,-20 44,10 Q 34,26 6,20 Z', T.fill2, T.line);
  }
  function frogItem(T) {
    return P.ellipse(0, 16, 46, 34, T.fill, T.line) +
      P.circle(0, -30, 34, T.fill, T.line) +
      P.circle(-18, -48, 13, T.fill, T.line) + P.circle(18, -48, 13, T.fill, T.line) +
      P.eye(-18, -50, 8, T.line) + P.eye(18, -50, 8, T.line) +
      P.path('M -22,-14 Q 0,8 22,-14', null, T.line, 3.5);
  }
  function butterflyItem(T) {
    return P.path('M 0,-14 C -28,-56 -82,-52 -86,-8 C -90,30 -30,34 0,14 Z', T.fill, T.line) +
      P.path('M 0,-14 C 28,-56 82,-52 86,-8 C 90,30 30,34 0,14 Z', T.fill2, T.line) +
      P.path('M 0,-24 L 0,20', null, T.line, 3.5) +
      P.path('M -9,-26 Q -22,-46 -32,-38 M 9,-26 Q 22,-46 32,-38', null, T.line, 3);
  }
  function turtleItem(T) {
    return P.ellipse(0, 6, 48, 36, T.fill, T.line) +
      P.path('M 0,6 L 0,-30 M 0,6 L -36,-14 M 0,6 L 36,-14', null, T.line, 3) +
      P.circle(58, -16, 20, T.fill2, T.line) +
      P.eye(64, -22, 6, T.line) +
      P.ellipse(-28, 40, 22, 10, T.fill2, T.line) +
      P.ellipse(28, 40, 22, 10, T.fill2, T.line);
  }
  function elephantItem(T) {
    return P.ellipse(0, 0, 48, 40, T.fill, T.line) +
      P.ellipse(-40, -18, 22, 26, T.fill2, T.line) +
      P.ellipse(40, -18, 22, 26, T.fill2, T.line) +
      P.path('M 8,32 Q 26,74 48,58 Q 34,54 30,36 Z', T.fill, T.line) +
      P.eye(-16, -8, 8, T.line) + P.eye(16, -8, 8, T.line);
  }
  function pigItem(T) {
    return P.ellipse(0, 0, 46, 38, T.fill, T.line) +
      P.path('M -30,-30 L -42,-56 L -14,-42 Z', T.fill, T.line) +
      P.path('M 30,-30 L 42,-56 L 14,-42 Z', T.fill, T.line) +
      P.ellipse(0, 12, 24, 17, T.fill2, T.line) +
      P.circle(-8, 12, 5, T.line, null, 0) + P.circle(8, 12, 5, T.line, null, 0) +
      P.eye(-20, -12, 8, T.line) + P.eye(20, -12, 8, T.line);
  }
  function pandaItem(T) {
    return P.circle(0, 0, 44, T.fill, T.line) +
      P.circle(-34, -34, 17, T.fill2, T.line) + P.circle(34, -34, 17, T.fill2, T.line) +
      P.ellipse(-18, -4, 13, 16, T.line, null, 0) +
      P.ellipse(18, -4, 13, 16, T.line, null, 0) +
      P.eye(-18, -4, 7, '#fff', null, 0) + P.eye(18, -4, 7, '#fff', null, 0) +
      P.circle(0, 12, 8, T.line, null, 0);
  }
  function penguinItem(T) {
    return P.ellipse(0, 6, 38, 46, T.line, null, 0) +
      P.ellipse(0, 14, 28, 34, '#FFF6E8', T.line, 3) +
      P.circle(0, -44, 30, T.line, null, 0) +
      P.ellipse(0, -40, 20, 24, '#FFF6E8', null, 0) +
      P.eye(-10, -48, 7, '#fff', null, 0) + P.eye(10, -48, 7, '#fff', null, 0) +
      P.path('M -8,-32 L 8,-32 L 0,-22 Z', '#FFB36B', T.line, 2.5) +
      P.path('M -20,50 L -6,50 M 20,50 L 6,50', null, '#FFB36B', 5);
  }
  function crabItem(T) {
    return P.ellipse(0, 6, 38, 30, T.fill, T.line) +
      P.ellipse(-30, -26, 13, 13, T.fill, T.line) +
      P.ellipse(30, -26, 13, 13, T.fill, T.line) +
      P.circle(-30, -26, 5, T.line, null, 0) + P.circle(30, -26, 5, T.line, null, 0) +
      P.path('M -34,10 L -54,26 M -30,20 L -52,34 M 34,10 L 54,26 M 30,20 L 52,34', null, T.line, 5) +
      P.path('M -12,26 L -16,44 M 12,26 L 16,44', null, T.line, 5);
  }
  function eggItem(T) {
    return P.path('M 0,-44 C 24,-44 34,-8 34,10 C 34,32 18,46 0,46 C -18,46 -34,32 -34,10 C -34,-8 -24,-44 0,-44 Z', T.fill, T.line) +
      P.ellipse(-12, 4, 9, 13, '#fff', null, 0);
  }
  function mushroomItem(T) {
    return P.rect(-9, -6, 18, 42, 6, '#FFF6E8', T.line, 3.5) +
      P.path('M -42,-6 A 42,34 0 0 1 42,-6 Z', T.fill, T.line) +
      P.circle(-18, -20, 7, '#FFF6E8', null, 0) +
      P.circle(14, -26, 5, '#FFF6E8', null, 0) +
      P.circle(26, -12, 6, '#FFF6E8', null, 0);
  }
  function cakeItem(T) {
    return P.rect(-38, -8, 76, 44, 8, T.fill, T.line) +
      P.path('M -38,-8 Q -26,6 -14,-8 Q -2,6 10,-8 Q 22,6 38,-8 L 38,-14 L -38,-14 Z', T.fill2, T.line, 3.5) +
      P.path('M 0,-14 L 0,-38', null, '#FF8A8A', 5) +
      P.path('M 0,-38 Q 8,-48 16,-40 Q 8,-34 0,-38 Z', '#FFD34D', null, 0);
  }
  function grapeItem(T) {
    var out = '', i;
    for (i = 0; i < 5; i++) {
      out += P.circle(-30 + (i % 3) * 30, 6 + Math.floor(i / 3) * 28, 16, T.fill, T.line, 3.5);
    }
    out += P.path('M 0,-14 L 0,-44', null, '#5EA24B', 4);
    out += P.leaf(14, -40, 26, 13, -30, '#8FCB8A', '#5EA24B', 3);
    return out;
  }
  function carrotItem(T) {
    return P.path('M 0,52 C -22,18 -20,-16 0,-40 C 20,-16 22,18 0,52 Z', T.fill, T.line) +
      P.path('M -8,-38 Q -26,-58 -34,-50 M 0,-42 Q 0,-64 4,-66 M 8,-38 Q 26,-58 34,-50', null, '#5EA24B', 5) +
      P.path('M -8,10 L 6,10 M -6,28 L 8,28', null, '#E0708C', 3);
  }
  function tomatoItem(T) {
    return P.circle(0, 8, 42, T.fill, T.line) +
      P.path('M 0,-34 L -20,-48 M 0,-34 L 20,-48 M 0,-34 L 0,-52', null, '#5EA24B', 5) +
      P.path('M -30,-8 Q -40,4 -34,14 M 30,-8 Q 40,4 34,14', null, '#E0708C', 3);
  }
  function orangeItem(T) {
    return P.circle(0, 4, 42, T.fill, T.line) +
      P.path('M 0,-38 L 0,-56', null, '#5EA24B', 5) +
      P.leaf(12, -50, 24, 12, -30, '#8FCB8A', '#5EA24B', 3);
  }
  function cookieItem(T) {
    return P.circle(0, 0, 40, T.fill, T.line) +
      P.circle(-14, -12, 6, '#8A5A2B', null, 0) +
      P.circle(12, -4, 6, '#8A5A2B', null, 0) +
      P.circle(-6, 14, 6, '#8A5A2B', null, 0) +
      P.circle(20, 18, 5, '#8A5A2B', null, 0);
  }
  function iceCreamItem(T) {
    return P.path('M -26,10 L 26,10 L 0,64 Z', '#E8C79A', T.line) +
      P.path('M -26,10 L 26,10 L 0,64 Z', null, T.line, 3) +
      P.circle(-14, -16, 20, T.fill, T.line) +
      P.circle(14, -16, 20, T.fill2, T.line) +
      P.circle(0, -38, 20, T.fill, T.line) +
      P.circle(-6, -46, 7, '#fff', null, 0);
  }
  function pearItem(T) {
    return P.path('M 0,-40 C -18,-34 -42,-6 -40,20 C -38,42 -12,50 0,50 C 12,50 38,42 40,20 C 42,-6 18,-34 0,-40 Z', T.fill, T.line) +
      P.path('M 0,-40 L 0,-58', null, '#8A5A2B', 5) +
      P.leaf(14, -50, 26, 13, -30, '#8FCB8A', '#5EA24B', 3);
  }
  function strawberryItem(T) {
    return P.path('M 0,50 C -38,20 -36,-24 0,-24 C 36,-24 38,20 0,50 Z', T.fill, T.line) +
      P.path('M 0,-24 L -18,-42 L 0,-34 L 18,-42 Z', '#5EA24B', T.line, 3.5) +
      P.circle(-14, 6, 4, '#FFF0A8', null, 0) + P.circle(12, -4, 4, '#FFF0A8', null, 0) +
      P.circle(4, 22, 4, '#FFF0A8', null, 0) + P.circle(-16, 26, 4, '#FFF0A8', null, 0);
  }
  function watermelonItem(T) {
    return P.path('M -46,26 A 46,46 0 0 1 46,26 Z', T.fill, T.line) +
      P.path('M -50,26 Q 0,44 50,26 L 46,22 Q 0,38 -46,22 Z', '#8FCB8A', T.line, 3.5) +
      P.circle(-16, 12, 5, T.line, null, 0) + P.circle(14, 14, 5, T.line, null, 0) +
      P.circle(0, 24, 5, T.line, null, 0);
  }
  function umbrellaItem(T) {
    return P.path('M -48,12 A 48,44 0 0 1 48,12 Z', T.fill, T.line) +
      P.path('M -48,12 Q -24,26 0,12 Q 24,26 48,12', null, T.line, 3) +
      P.path('M 0,12 L 0,54 Q 0,64 -12,62', null, T.line, 5);
  }
  function sockItem(T) {
    return P.path('M -22,-44 L 22,-44 L 22,10 L 48,26 Q 58,34 50,44 Q 42,54 30,46 L -22,18 Z', T.fill, T.line) +
      P.path('M -22,-30 L 22,-30', null, T.fill2, 8);
  }
  function shoeItem(T) {
    return P.path('M -46,20 Q -46,-8 -20,-8 L 6,-8 Q 24,-8 34,4 L 48,16 Q 54,22 48,28 L -36,28 Q -46,28 -46,20 Z', T.fill, T.line) +
      P.path('M -20,-2 L -6,16 M 0,-2 L 14,16', null, T.fill2, 4);
  }
  function cupItem(T) {
    return P.path('M -32,-26 L 32,-26 L 24,34 Q 24,44 12,44 L -12,44 Q -24,44 -24,34 Z', T.fill, T.line) +
      P.path('M 32,-14 Q 52,-14 50,6 Q 48,24 28,22', null, T.line, 5) +
      P.path('M -14,-44 Q -6,-52 -16,-58 M 4,-44 Q 12,-52 4,-58', null, '#BFD9E8', 4);
  }
  function lampItem(T) {
    return P.path('M -34,10 L 34,10 L 20,-32 L -20,-32 Z', T.fill, T.line) +
      P.rect(-6, 10, 12, 34, 4, T.line, null, 0) +
      P.ellipse(0, 48, 26, 8, T.line, null, 0) +
      P.circle(0, -10, 9, '#FFF6C8', null, 0);
  }
  function bookItem(T) {
    return P.rect(-40, -34, 80, 68, 8, T.fill, T.line) +
      P.rect(-40, -34, 14, 68, 4, T.fill2, T.line) +
      P.path('M 6,-20 L 28,-20 M 6,-4 L 28,-4 M 6,12 L 22,12', null, T.line, 3.5);
  }
  function kiteItem(T) {
    return P.path('M 0,-46 L 34,0 L 0,46 L -34,0 Z', T.fill, T.line) +
      P.path('M 0,-46 L 0,46 M -34,0 L 34,0', null, T.fill2, 3.5) +
      P.path('M 0,46 Q 12,60 0,72 Q -12,84 0,92', null, T.line, 3.5) +
      P.path('M 0,58 L 12,66 L 0,74 L -12,66 Z', T.fill2, T.line, 2.5);
  }
  function drumItem(T) {
    return P.ellipse(0, -20, 42, 14, '#FFF6E8', T.line) +
      P.path('M -42,-20 L -42,22 Q 0,44 42,22 L 42,-20', T.fill, T.line) +
      P.path('M -30,-6 L -30,24 M 0,-2 L 0,32 M 30,-6 L 30,24', null, T.fill2, 4) +
      P.path('M -26,-30 L -34,-58 M 26,-30 L 34,-58', null, '#8A5A2B', 5);
  }
  function bellItem(T) {
    return P.path('M -34,24 Q -34,-22 0,-22 Q 34,-22 34,24 Z', T.fill, T.line) +
      P.path('M -40,24 L 40,24 L 36,34 L -36,34 Z', T.fill2, T.line) +
      P.circle(0, 42, 9, T.fill2, T.line, 3.5) +
      P.circle(-10, -4, 6, '#fff', null, 0);
  }
  function clockItem(T) {
    return P.circle(0, 0, 40, T.fill, T.line) +
      P.circle(0, 0, 32, '#FFF6E8', T.line, 3.5) +
      P.path('M 0,-20 L 0,0 L 14,8', null, T.line, 5) +
      P.circle(0, 0, 4, T.line, null, 0);
  }
  function moonItem(T) {
    return P.path('M 18,-40 A 40,40 0 1 0 18,40 A 32,32 0 1 1 18,-40 Z', T.fill, T.line) +
      P.circle(-22, -14, 7, '#FFF1CE', null, 0) +
      P.circle(-10, 20, 5, '#FFF1CE', null, 0);
  }
  function raindropItem(T) {
    return P.path('M 0,-38 C 16,-12 26,2 26,16 A 26,26 0 0 1 -26,16 C -26,2 -16,-12 0,-38 Z', T.fill, T.line) +
      P.circle(-8, 12, 7, '#fff', null, 0);
  }
  function snowmanItem(T) {
    return P.circle(0, 22, 34, T.fill, T.line) +
      P.circle(0, -20, 26, T.fill, T.line) +
      P.circle(-9, -26, 5, T.line, null, 0) + P.circle(9, -26, 5, T.line, null, 0) +
      P.path('M 0,-14 L 0,-6 M 0,-6 L 10,-12', null, '#FF9A6C', 4) +
      P.path('M 0,-46 L 0,-62 M -16,-56 L 0,-62 L 16,-56', null, T.line, 4) +
      P.rect(-26, 4, 52, 10, 4, T.accent, T.line, 3);
  }
  function leafItem(T) {
    return P.path('M 0,-44 C 34,-30 40,18 0,44 C -40,18 -34,-30 0,-44 Z', T.fill, T.line) +
      P.path('M 0,-44 L 0,44 M 0,-20 L 22,-6 M 0,-20 L -22,-6 M 0,6 L 20,18 M 0,6 L -20,18', null, T.line, 3);
  }
  function snailItem(T) {
    return P.path('M 6,26 Q -40,26 -40,-4 A 46,46 0 1 1 52,-4 Q 46,26 6,26 Z', T.fill, T.line) +
      P.circle(6, -4, 26, T.fill2, T.line) +
      P.path('M 12,-26 Q 30,-52 40,-44 M 24,-32 Q 44,-56 54,-44', null, T.line, 4) +
      P.circle(44, 8, 5, T.line, null, 0);
  }

  /* ================= 情绪情境图标 ================= */
  function coldArt(T) {
    return P.cloud(0, -18, 40, '#D7E8F5', '#8FB4CE', 4) +
      P.path('M -32,16 L -40,42 M -6,16 L -14,46 M 20,16 L 12,42', null, '#7FB6E0', 6) +
      P.path('M 34,-30 l 10,-14 M 44,-14 l 14,-10 M 38,-14 l -2,-16', null, '#A8D98A', 5);
  }
  function hungryArt(T) {
    return P.ellipse(0, 6, 40, 44, T.fill2, T.line) +
      P.path('M -24,-24 Q 0,-42 24,-24', null, T.line, 4) +
      P.ellipse(0, 12, 22, 26, '#FFF6E8', T.line, 3.5) +
      P.path('M -30,44 L -34,58 M 30,44 L 34,58', null, T.line, 5);
  }
  function sickArt(T) {
    return P.ellipse(0, 14, 40, 36, T.fill2, T.line) +
      P.circle(-16, -24, 13, T.fill, T.line) +
      P.circle(16, -24, 13, T.fill, T.line) +
      P.path('M -16,-24 L 16,-24 M 16,-24 L -16,-24', null, T.line, 3.5) +
      P.path('M -14,20 Q 0,4 14,20', null, T.line, 4);
  }
  function shyArt(T) {
    return P.circle(0, 0, 56, T.fill, T.line) +
      P.eye(-20, -8, 13, T.line) + P.eye(20, -8, 13, T.line) +
      P.blush(-42, 10, 18, '#FF9EA9') + P.blush(42, 10, 18, '#FF9EA9') +
      P.path('M -30,-30 Q -14,-40 0,-32 M 30,-30 Q 14,-40 0,-32', null, T.line, 5);
  }
  function excitedArt(T) {
    return P.star(0, 0, 52, T.fill, T.line) +
      P.path('M 0,-14 L 0,14 M -14,0 L 14,0', null, T.line, 4);
  }
  function boredArt(T) {
    return P.circle(0, 0, 56, T.fill, T.line) +
      P.path('M -22,-6 Q -10,2 2,-6 M 6,-6 Q 18,2 30,-6', null, T.line, 5) +
      P.path('M -16,26 L 16,26', null, T.line, 5) +
      P.path('M -34,-38 L -6,-30 M 34,-38 L 6,-30', null, T.line, 4.5);
  }
  function lonelyArt(T) {
    return P.circle(0, 0, 56, T.fill, T.line) +
      P.eye(-20, -8, 13, T.line) + P.eye(20, -8, 13, T.line) +
      P.path('M -14,26 Q 0,14 14,26', null, T.line, 5) +
      P.path('M 40,-34 l 8,-12 M 46,-24 l 12,-4', null, '#9C9486', 4);
  }
  function scaredArt(T) {
    return P.circle(0, 0, 56, T.fill, T.line) +
      P.ellipse(-20, -12, 11, 15, '#fff', T.line, 3.5) +
      P.ellipse(20, -12, 11, 15, '#fff', T.line, 3.5) +
      P.circle(-19, -12, 5, '#3A3F47', null, 0) + P.circle(21, -12, 5, '#3A3F47', null, 0) +
      P.ellipse(0, 24, 13, 17, T.line, T.line, 4);
  }
  function proudArt(T) {
    return P.star(0, 0, 48, T.fill, T.line) +
      P.path('M -30,-30 L -46,-46 M 30,-30 L 46,-46 M 0,-44 L 0,-62', null, '#FFB36B', 5);
  }

  /* ================= 注册 ================= */

  /* snap 关卡图形：base + parts（坐标即最终位置） */
  PH.Art.register('snap-cat', function () {
    var T = PH.Parts.theme.orange;
    return {
      base: catBody(T),
      parts: [
        { id: 'tail', name: '尾巴', art: catTail(T) },
        { id: 'head', name: '脑袋', art: catHead(T) },
        { id: 'paw', name: '爪子', art: catPaw(T) }
      ]
    };
  });
  PH.Art.register('snap-dog', function () {
    var T = PH.Parts.theme.purple;
    return {
      base: dogBody(T),
      parts: [
        { id: 'head', name: '脑袋', art: dogHead(T) },
        { id: 'tail', name: '尾巴', art: dogTail(T) },
        { id: 'leg', name: '腿', art: dogLeg(T) }
      ]
    };
  });
  PH.Art.register('snap-rabbit', function () {
    var T = PH.Parts.theme.pink;
    return {
      base: rabbitBody(T),
      parts: [
        { id: 'head', name: '脑袋', art: rabbitHead(T) },
        { id: 'foot', name: '小脚', art: rabbitFoot(T) }
      ]
    };
  });
  PH.Art.register('snap-bird', function () {
    var T = PH.Parts.theme.cyan;
    return {
      base: birdBody(T),
      parts: [
        { id: 'head', name: '脑袋', art: birdHead(T) },
        { id: 'wing', name: '翅膀', art: birdWing(T) },
        { id: 'tail', name: '尾羽', art: birdTail(T) }
      ]
    };
  });
  PH.Art.register('snap-turtle', function () {
    var T = PH.Parts.theme.green;
    return {
      base: turtleShell(T),
      parts: [
        { id: 'head', name: '脑袋', art: turtleHead(T) },
        { id: 'foot', name: '脚丫', art: turtleFoot(T) }
      ]
    };
  });
  PH.Art.register('snap-butterfly', function () {
    var T = PH.Parts.theme.yellow;
    return {
      base: butterflyBody(T),
      parts: [
        { id: 'head', name: '脑袋', art: butterflyHead(T) },
        { id: 'spot', name: '花纹', art: butterflySpot(T) }
      ]
    };
  });
  PH.Art.register('snap-frog', function () {
    var T = PH.Parts.theme.green;
    return {
      base: frogBody(T),
      parts: [
        { id: 'head', name: '脑袋', art: frogHead(T) },
        { id: 'foot', name: '脚丫', art: frogFoot(T) }
      ]
    };
  });
  PH.Art.register('snap-face', function () { return bodyFace(PH.Parts.theme.pink); });

  /* 物品 id → 图形（供 place / free / sense 机制包按 id 取用） */
  PH.Art.addItems = function (map) {
    var items = PH.Art.items = PH.Art.items || {};
    Object.keys(map).forEach(function (k) { items[k] = map[k]; });
  };
  PH.Art.addItems({
    /* 动物 */
    rabbit: [rabbitItem, 'pink'], bird: [birdItem, 'cyan'],
    frog: [frogItem, 'green'], butterfly: [butterflyItem, 'yellow'],
    turtle: [turtleItem, 'green'], elephant: [elephantItem, 'blue'],
    pig: [pigItem, 'pink'], panda: [pandaItem, 'gray'],
    penguin: [penguinItem, 'blue'], crab: [crabItem, 'red'],
    /* 水果与食物 */
    egg: [eggItem, 'yellow'], mushroom: [mushroomItem, 'red'],
    cake: [cakeItem, 'pink'], grape: [grapeItem, 'purple'],
    carrot: [carrotItem, 'orange'], tomato: [tomatoItem, 'red'],
    orange: [orangeItem, 'orange'], cookie: [cookieItem, 'yellow'],
    iceCream: [iceCreamItem, 'pink'], pear: [pearItem, 'yellow'],
    strawberry: [strawberryItem, 'red'], watermelon: [watermelonItem, 'red'],
    /* 日用品 */
    umbrella: [umbrellaItem, 'purple'], sock: [sockItem, 'cyan'],
    shoe: [shoeItem, 'orange'], cup: [cupItem, 'blue'],
    lamp: [lampItem, 'yellow'], book: [bookItem, 'green'],
    kite: [kiteItem, 'pink'], drum: [drumItem, 'red'],
    bell: [bellItem, 'yellow'], clock: [clockItem, 'cyan'],
    /* 自然 */
    moon: [moonItem, 'yellow'], raindrop: [raindropItem, 'blue'],
    snowman: [snowmanItem, 'blue'], leaf: [leafItem, 'green'],
    snail: [snailItem, 'yellow'],
    /* 情绪情境 */
    cold: [coldArt, 'blue'], hungry: [hungryArt, 'orange'],
    sick: [sickArt, 'green'], shy: [shyArt, 'pink'],
    excited: [excitedArt, 'yellow'], bored: [boredArt, 'purple'],
    lonely: [lonelyArt, 'gray'], scared: [scaredArt, 'cyan'],
    proud: [proudArt, 'yellow']
  });
})();
