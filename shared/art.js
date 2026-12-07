/* =====================================================================
 * shared/art.js —— 共享图形库（用 parts.js 的图元拼装，保证画风统一）
 * 每个图形函数返回：
 *   { base: 底座SVG, parts: [{id,name,art}] }
 *   snap 类关卡的 parts.art 采用「坐标即最终位置」约定（与 vehicle-puzzle 一致）
 *   其余关卡的 parts.art 以自身中心为原点，由机制包定位
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};
  var P = PH.Parts;

  /* ================= 小鲸鱼（snap 关卡：拼装对象） ================= */
  function whale(T) {
    var base =
      P.ellipse(520, 300, 210, 112, T.fill, T.line) +
      P.ellipse(496, 342, 158, 68, T.fill2, null, 0) +
      P.path('M 352,292 Q 316,306 300,290', null, T.line, 4) +
      P.blush(372, 300, 22, '#FFB3C7') +
      P.blush(430, 300, 22, '#FFB3C7');
    var parts = [
      {
        id: 'tail', name: '尾巴',
        art: P.path('M 716,214 Q 806,246 790,300 Q 806,354 716,386 Q 762,300 716,214 Z', T.fill, T.line)
      },
      {
        id: 'fin', name: '鱼鳍',
        art: P.path('M 462,388 Q 520,452 578,388 Q 520,414 462,388 Z', T.fill2, T.line)
      },
      {
        id: 'spout', name: '喷水孔',
        /* 整组喷水图形要完整落在画面内：y 取 150~250，避免被舞台顶部裁切 */
        art: P.path('M 404,246 Q 392,206 376,186', null, T.line, 5) +
             P.circle(370, 176, 11, T.fill2, T.line, 3.5) +
             P.circle(400, 162, 8, T.fill2, T.line, 3.5) +
             P.circle(432, 174, 6, T.fill2, T.line, 3)
      },
      {
        id: 'eye', name: '眼睛',
        art: P.eye(382, 256, 20, T.line)
      }
    ];
    return { base: base, parts: parts };
  }

  /* ================= 分类投放用的物品 ================= */
  function apple(T) {
    return P.circle(0, 8, 54, T.fill, T.line) +
      P.path('M 0,-42 Q 6,-64 24,-70', null, '#8A5A2B', 6) +
      P.leaf(20, -54, 44, 22, -24, T.fill2, T.line, 3.5);
  }
  function banana(T) {
    return P.path('M -58,-34 Q 4,66 62,10 Q 20,40 -42,-22 Z', T.fill, T.line) +
      P.path('M -44,-26 Q 8,50 54,8', null, '#D98A3C', 3);
  }
  function catArt(T) {
    return P.path('M -48,-18 L -52,-64 L -18,-40 Z', T.fill, T.line) +
      P.path('M 48,-18 L 52,-64 L 18,-40 Z', T.fill, T.line) +
      P.circle(0, 0, 52, T.fill, T.line) +
      P.eye(-20, -4, 13, T.line) + P.eye(20, -4, 13, T.line) +
      P.path('M -7,14 L 7,14 L 0,23 Z', '#FF9A9A', T.line, 3) +
      P.path('M 0,23 Q -8,36 -20,32 M 0,23 Q 8,36 20,32', null, T.line, 3) +
      P.path('M -46,12 L -76,6 M -46,20 L -74,24 M 46,12 L 76,6 M 46,20 L 74,24', null, T.line, 3);
  }
  function fishArt(T) {
    return P.path('M 44,0 L 78,-30 L 78,30 Z', T.fill2, T.line) +
      P.ellipse(-6, 0, 54, 36, T.fill, T.line) +
      P.circle(-34, -8, 10, '#fff', T.line, 3) +
      P.circle(-31, -8, 5, '#3A3F47', null, 0) +
      P.path('M -6,-30 Q 4,-52 18,-32', null, T.line, 3.5);
  }
  function miniCar(T) {
    return P.rect(-62, -14, 124, 44, 16, T.fill, T.line) +
      P.path('M -34,-14 L -18,-42 L 26,-42 L 44,-14 Z', T.fill2, T.line) +
      P.circle(-30, 30, 16, '#3A3F47', '#22262B', 4) +
      P.circle(30, 30, 16, '#3A3F47', '#22262B', 4) +
      P.circle(-30, 30, 7, '#e9ecf0', null, 0) +
      P.circle(30, 30, 7, '#e9ecf0', null, 0);
  }
  function busArt(T) {
    return P.rect(-72, -46, 144, 86, 16, T.fill, T.line) +
      P.rect(-56, -34, 40, 30, 8, T.fill2, T.line, 3.5) +
      P.rect(-4, -34, 40, 30, 8, T.fill2, T.line, 3.5) +
      P.circle(-34, 40, 15, '#3A3F47', '#22262B', 4) +
      P.circle(34, 40, 15, '#3A3F47', '#22262B', 4) +
      P.circle(-34, 40, 6, '#e9ecf0', null, 0) +
      P.circle(34, 40, 6, '#e9ecf0', null, 0);
  }
  function toyStar(T) {
    return P.star(0, 0, 58, T.fill, T.line);
  }
  function duckArt(T) {
    return P.ellipse(0, 12, 56, 38, T.fill, T.line) +
      P.circle(24, -32, 32, T.fill, T.line) +
      P.path('M 50,-34 L 84,-24 L 50,-14 Z', T.accent, T.line, 3.5) +
      P.circle(32, -40, 8, '#3A3F47', null, 0);
  }

  /* ================= 自由拼贴用的背景块 ================= */
  function sunArt(T) {
    var out = '', i;
    for (i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      out += P.path('M ' + Math.cos(a) * 56 + ',' + Math.sin(a) * 56 + ' L ' + Math.cos(a) * 82 + ',' + Math.sin(a) * 82,
        null, T.line, 8);
    }
    return out + P.circle(0, 0, 54, T.fill, T.line) + P.circle(-16, -14, 9, '#fff', null, 0);
  }
  function cloudArt(T) {
    return P.cloud(0, 0, 62, T.fill, T.line);
  }
  function treeArt(T) {
    return P.rect(-12, 10, 24, 56, 8, '#A9744A', '#7C5236', 4) +
      P.circle(0, -26, 52, T.fill, T.line) +
      P.circle(-38, -4, 34, T.fill, T.line) +
      P.circle(38, -4, 34, T.fill, T.line);
  }
  function houseArt(T) {
    return P.path('M -56,-6 L 0,-58 L 56,-6 Z', T.accent, T.line) +
      P.rect(-44, -6, 88, 68, 10, T.fill, T.line) +
      P.rect(-14, 22, 28, 40, 8, '#A9744A', T.line, 3.5) +
      P.circle(6, 42, 4, '#fff', null, 0);
  }
  function flowerArt(T) {
    return P.path('M 0,10 L 0,64', null, '#5EA24B', 6) +
      P.leaf(-22, 38, 34, 15, 30, '#8FCB8A', '#5EA24B', 3) +
      P.flower(0, -14, 40, T.fill, T.line);
  }
  function rainbowArt(T) {
    var out = '', cols = ['#FF8A8A', '#FFB36B', '#FFD978', '#8FD8A0', '#8FCBEE'], i;
    for (i = 0; i < cols.length; i++) {
      out += '<path d="M ' + (-70 + i * 13) + ',30 A ' + (70 - i * 13) + ',' + (70 - i * 13) + ' 0 0 1 ' + (70 - i * 13) + ',30" fill="none" stroke="' + cols[i] + '" stroke-width="13" stroke-linecap="round"/>';
    }
    return out;
  }

  /* ================= 影子配对用的角色 ================= */
  function dogArt(T) {
    return P.ellipse(-46, -8, 22, 40, T.fill2, T.line) +
      P.ellipse(46, -8, 22, 40, T.fill2, T.line) +
      P.circle(0, 0, 52, T.fill, T.line) +
      P.eye(-20, -6, 13, T.line) + P.eye(20, -6, 13, T.line) +
      P.ellipse(0, 26, 20, 15, '#F2C9A0', T.line, 3.5) +
      P.path('M 0,16 Q -6,22 0,22 Q 6,22 0,16', null, T.line, 3);
  }

  /* ================= 规律补全用的物品与几何形 ================= */
  function ball(T) {
    return P.circle(0, 0, 52, T.fill, T.line) +
      P.path('M -52,0 A 52 52 0 0 1 52,0', null, '#FF8A8A', 15) +
      P.path('M 0,-52 A 52 52 0 0 1 0,52', null, '#FFE08A', 15) +
      P.circle(-20, -20, 11, '#fff', null, 0);
  }
  function berry(T) {
    var out = P.path('M 0,54 C -46,20 -44,-34 0,-34 C 44,-34 46,20 0,54 Z', T.fill, T.line), i;
    for (i = 0; i < 6; i++) {
      out += P.circle(-22 + (i % 3) * 22, -14 + Math.floor(i / 3) * 20, 4, '#FFF0A8', null, 0);
    }
    return out + P.path('M 0,-34 L -20,-54 L 0,-45 L 20,-54 Z', '#5EA24B', T.line, 3.5);
  }
  function lemon(T) {
    return P.ellipse(0, 0, 54, 40, T.fill, T.line) +
      P.path('M -54,0 L -72,-16 M 54,0 L 72,16', null, T.line, 5) +
      P.circle(-18, -12, 9, '#fff7c9', null, 0);
  }
  function bone(T) {
    return P.rect(-32, -11, 64, 22, 11, '#FFF6E8', T.line, 4) +
      P.circle(-36, -15, 15, '#FFF6E8', T.line, 4) +
      P.circle(-36, 15, 15, '#FFF6E8', T.line, 4) +
      P.circle(36, -15, 15, '#FFF6E8', T.line, 4) +
      P.circle(36, 15, 15, '#FFF6E8', T.line, 4);
  }
  function dotShape(T) {
    return P.circle(0, 0, 42, T.fill, T.line);
  }
  function squareShape(T) {
    return P.rect(-40, -40, 80, 80, 14, T.fill, T.line);
  }
  function heartShape(T) {
    return P.heart(0, 0, 46, T.fill, T.line);
  }

  /* ================= 我的身体（snap 关卡：认识身体结构） ================= */
  function bodyPerson(T) {
    var base =
      P.rect(450, 240, 180, 170, 36, T.fill, T.line) +
      P.path('M 462,268 Q 540,304 618,268', null, T.line, 3.5) +
      P.circle(540, 330, 12, T.fill2, T.line, 3);
    var parts = [
      {
        id: 'head', name: '头',
        art: P.circle(540, 145, 72, T.fill, T.line) +
             P.eye(512, 132, 15, T.line) + P.eye(568, 132, 15, T.line) +
             P.smile(540, 166, 21, T.line, 5) +
             P.blush(496, 162, 13, '#FFB3C7') + P.blush(584, 162, 13, '#FFB3C7')
      },
      { id: 'handL', name: '左手', art: P.circle(392, 300, 42, T.fill2, T.line) },
      { id: 'handR', name: '右手', art: P.circle(688, 300, 42, T.fill2, T.line) },
      { id: 'footL', name: '左脚', art: P.ellipse(484, 452, 36, 44, T.fill2, T.line) },
      { id: 'footR', name: '右脚', art: P.ellipse(596, 452, 36, 44, T.fill2, T.line) }
    ];
    return { base: base, parts: parts };
  }

  /* ================= 情绪表情 ================= */
  function faceHappy(T) {
    return P.circle(0, 0, 62, T.fill, T.line) +
      P.path('M -36,-6 Q -22,-28 -8,-6', null, T.line, 6) +
      P.path('M 8,-6 Q 22,-28 36,-6', null, T.line, 6) +
      P.path('M -28,12 Q 0,44 28,12', null, T.line, 6) +
      P.blush(-40, 12, 15, '#FF9EA9') + P.blush(40, 12, 15, '#FF9EA9');
  }
  function faceSad(T) {
    return P.circle(0, 0, 62, T.fill, T.line) +
      P.path('M -38,-24 Q -22,-8 -6,-24', null, T.line, 6) +
      P.path('M 6,-24 Q 22,-8 38,-24', null, T.line, 6) +
      P.path('M -26,36 Q 0,14 26,36', null, T.line, 6) +
      P.path('M -40,-42 L -10,-32', null, T.line, 5) +
      P.path('M 40,-42 L 10,-32', null, T.line, 5);
  }
  function faceAngry(T) {
    return P.circle(0, 0, 62, T.fill, T.line) +
      P.path('M -38,-4 Q -22,-18 -6,-4', null, T.line, 6) +
      P.path('M 6,-4 Q 22,-18 38,-4', null, T.line, 6) +
      P.path('M -24,32 L 24,32', null, T.line, 6) +
      P.path('M -40,-36 L -8,-24', null, T.line, 6) +
      P.path('M 40,-36 L 8,-24', null, T.line, 6);
  }
  function faceSleepy(T) {
    return P.circle(0, 0, 62, T.fill, T.line) +
      P.path('M -36,-6 Q -22,6 -8,-6', null, T.line, 6) +
      P.path('M 8,-6 Q 22,6 36,-6', null, T.line, 6) +
      P.ellipse(0, 26, 12, 14, T.line, T.line, 4) +
      P.path('M 40,-44 l 10,-10 l 10,10 l -10,10 z', null, T.line, 4) +
      P.path('M 56,-60 l 8,-8 l 8,8 l -8,8 z', null, T.line, 3.5);
  }
  function faceSurprised(T) {
    return P.circle(0, 0, 62, T.fill, T.line) +
      P.circle(-24, -10, 15, '#fff', T.line, 4) +
      P.circle(24, -10, 15, '#fff', T.line, 4) +
      P.circle(-22, -10, 7, '#3A3F47', null, 0) +
      P.circle(26, -10, 7, '#3A3F47', null, 0) +
      P.ellipse(0, 26, 16, 20, T.line, T.line, 4);
  }

  /* ================= 情绪情境图标 ================= */
  function rainyArt(T) {
    return P.cloud(0, -26, 46, '#D7E8F5', '#8FB4CE', 4) +
      P.path('M -30,18 L -38,48', null, '#7FB6E0', 7) +
      P.path('M -4,18 L -12,52', null, '#7FB6E0', 7) +
      P.path('M 24,18 L 16,46', null, '#7FB6E0', 7);
  }
  function giftArt(T) {
    return P.rect(-52, -22, 104, 78, 12, T.fill, T.line) +
      P.rect(-58, -36, 116, 24, 10, T.fill2, T.line) +
      P.rect(-11, -36, 22, 92, 6, '#FF8A8A', T.line, 3.5) +
      P.path('M 0,-36 C -26,-38 -34,-62 -16,-64 C -6,-65 0,-50 0,-36 Z', '#FF8A8A', T.line, 3.5) +
      P.path('M 0,-36 C 26,-38 34,-62 16,-64 C 6,-65 0,-50 0,-36 Z', '#FF8A8A', T.line, 3.5);
  }
  function bedArt(T) {
    return P.rect(-62, -6, 124, 46, 12, T.fill, T.line) +
      P.rect(-62, -30, 40, 26, 10, '#FFF6E8', T.line, 3.5) +
      P.rect(-56, -4, 116, 18, 8, T.fill2, T.line, 3.5) +
      P.path('M -62,40 L -62,56 M 62,40 L 62,56', null, T.line, 6);
  }

  /* ================= 自由拼贴新素材 ================= */
  function rocketArt(T) {
    return P.path('M 0,-72 C 34,-40 38,10 26,52 L -26,52 C -38,10 -34,-40 0,-72 Z', T.fill, T.line) +
      P.circle(0, -14, 17, '#D9F0FC', T.line, 4) +
      P.path('M -26,34 L -52,58 L -24,52 Z', T.fill2, T.line) +
      P.path('M 26,34 L 52,58 L 24,52 Z', T.fill2, T.line) +
      P.path('M -14,52 L 0,86 L 14,52 Z', '#FF9A6C', T.line, 3.5);
  }
  function planetArt(T) {
    return P.circle(0, 0, 46, T.fill, T.line) +
      P.ellipse(0, 0, 76, 22, 'none', T.line, 7) +
      P.circle(-16, -16, 10, T.fill2, null, 0);
  }
  function bubbleArt(T) {
    return P.circle(0, 0, 40, 'none', T.line, 6) +
      P.circle(-14, -14, 10, '#FFFFFF', null, 0) +
      P.circle(-30, 24, 22, 'none', T.line, 5);
  }
  function seaweedArt(T) {
    return P.path('M 0,60 C -18,20 -12,-20 4,-60 C 16,-20 14,20 0,60 Z', T.fill, T.line);
  }
  function coralArt(T) {
    return P.path('M -4,60 L -4,10 M -4,10 C -30,6 -34,-26 -18,-30 M 4,60 L 4,0 M 4,0 C 26,-6 30,-38 14,-42 M -4,34 C 22,32 30,12 18,2',
      null, T.fill, 9) + P.path('M -8,60 L 10,60', null, T.line, 8);
  }
  function submarineArt(T) {
    return P.ellipse(0, 0, 66, 44, T.fill, T.line) +
      P.rect(-14, -44, 30, 22, 8, T.fill2, T.line, 3.5) +
      P.path('M 58,-8 L 88,-26 L 88,26 L 58,8 Z', T.fill2, T.line, 3.5) +
      P.circle(-26, -6, 14, '#D9F0FC', T.line, 4) +
      P.circle(-26, -6, 7, '#3A3F47', null, 0);
  }

  /* ================= 注册 ================= */
  PH.Art.whale = whale;
  PH.Art.apple = apple;
  PH.Art.banana = banana;
  PH.Art.catArt = catArt;
  PH.Art.fishArt = fishArt;
  PH.Art.miniCar = miniCar;
  PH.Art.busArt = busArt;
  PH.Art.toyStar = toyStar;
  PH.Art.duckArt = duckArt;
  PH.Art.sunArt = sunArt;
  PH.Art.cloudArt = cloudArt;
  PH.Art.treeArt = treeArt;
  PH.Art.houseArt = houseArt;
  PH.Art.flowerArt = flowerArt;
  PH.Art.rainbowArt = rainbowArt;
  PH.Art.dogArt = dogArt;
  PH.Art.ball = ball;
  PH.Art.berry = berry;
  PH.Art.lemon = lemon;
  PH.Art.bone = bone;
  PH.Art.dotShape = dotShape;
  PH.Art.squareShape = squareShape;
  PH.Art.heartShape = heartShape;
  PH.Art.bodyPerson = bodyPerson;
  PH.Art.faceHappy = faceHappy;
  PH.Art.faceSad = faceSad;
  PH.Art.faceAngry = faceAngry;
  PH.Art.faceSleepy = faceSleepy;
  PH.Art.faceSurprised = faceSurprised;
  PH.Art.rainyArt = rainyArt;
  PH.Art.giftArt = giftArt;
  PH.Art.bedArt = bedArt;
  PH.Art.rocketArt = rocketArt;
  PH.Art.planetArt = planetArt;
  PH.Art.bubbleArt = bubbleArt;
  PH.Art.seaweedArt = seaweedArt;
  PH.Art.coralArt = coralArt;
  PH.Art.submarineArt = submarineArt;

  /* 关卡 id → 图形定义 */
  PH.Art.register('snap-whale', function () { return whale(PH.Parts.theme.blue); });
  PH.Art.register('snap-body', function () { return bodyPerson(PH.Parts.theme.orange); });

  /* 物品 id → 图形（供 place / free / sense 机制包按 id 取用） */
  PH.Art.items = {
    apple: [apple, 'green'], banana: [banana, 'yellow'], cat: [catArt, 'orange'],
    fish: [fishArt, 'blue'], miniCar: [miniCar, 'pink'], bus: [busArt, 'purple'],
    duck: [duckArt, 'yellow'], sun: [sunArt, 'yellow'], cloud: [cloudArt, 'blue'],
    tree: [treeArt, 'green'], house: [houseArt, 'pink'], flower: [flowerArt, 'pink'],
    rainbow: [rainbowArt, 'purple'], dog: [dogArt, 'orange'], star: [toyStar, 'yellow'],
    ball: [ball, 'blue'], berry: [berry, 'pink'], lemon: [lemon, 'yellow'],
    bone: [bone, 'orange'], dot: [dotShape, 'blue'], square: [squareShape, 'pink'],
    heart: [heartShape, 'red'],
    /* 身体与情绪 */
    faceHappy: [faceHappy, 'yellow'], faceSad: [faceSad, 'blue'],
    faceAngry: [faceAngry, 'red'], faceSleepy: [faceSleepy, 'purple'],
    faceSurprised: [faceSurprised, 'cyan'],
    rainy: [rainyArt, 'blue'], gift: [giftArt, 'pink'], bed: [bedArt, 'orange'],
    /* 自由拼贴 */
    rocket: [rocketArt, 'red'], planet: [planetArt, 'purple'],
    bubble: [bubbleArt, 'cyan'], seaweed: [seaweedArt, 'green'],
    coral: [coralArt, 'pink'], submarine: [submarineArt, 'yellow']
  };
  PH.Art.item = function (id) {
    var it = PH.Art.items[id];
    if (!it) { console.warn('[art] 未知物品：' + id); return ''; }
    return it[0](PH.Parts.theme[it[1]]);
  };
})();
