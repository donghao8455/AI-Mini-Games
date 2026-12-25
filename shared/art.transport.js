/* =====================================================================
 * shared/art.transport.js —— 载具图形定义（7 个老载具 + 手写新增的挖掘机）
 *
 * 前 7 个载具由 tools/migrate_transport.py 从老游戏 games/vehicle-puzzle/index.html
 * 机械转换而来，**重跑该脚本会覆盖本文件**——要改这 7 个图形请改脚本后重跑。
 * 挖掘机（art_excavator）是手写新增的，不在迁移脚本范围内。
 *
 * 坐标系与老游戏完全一致（画布 1080×608，art 坐标即最终位置），
 * 因此迁移后拼装手感与老版本一致。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};
  var NS = 'http://www.w3.org/2000/svg';
  /* 老游戏把世界平移了 (300, 150)；新引擎没有这层，这里补上 */
  var OX = 300, OY = 150;

  /* ---- 老游戏的三个图形生成器（从原文件平移） ---- */
  function WHEEL(cx) { return `
  <circle cx="${cx}" cy="226" r="50" fill="#3a3f47" stroke="#22262b" stroke-width="4"/>
  <circle cx="${cx}" cy="226" r="28" fill="#e9ecf0" stroke="#b8bec8" stroke-width="3"/>
  <circle cx="${cx}" cy="226" r="11" fill="#b9c0ca"/>
  <path d="M ${cx - 35},205 A 42 42 0 0 1 ${cx - 12},180" fill="none" stroke="#5c636d" stroke-width="5" stroke-linecap="round"/>`; }
  function FAR_WHEELS() { return `
  <ellipse cx="255" cy="292" rx="255" ry="13" fill="#ead9c0" opacity=".7"/>
  <circle cx="92" cy="240" r="44" fill="#2f343b" stroke="#1f2328" stroke-width="4"/><circle cx="92" cy="240" r="20" fill="#8b929c"/>
  <circle cx="404" cy="240" r="44" fill="#2f343b" stroke="#1f2328" stroke-width="4"/><circle cx="404" cy="240" r="20" fill="#8b929c"/>`; }
  function BUMPER(stroke) { return `
  <rect x="42" y="222" width="8" height="12" rx="3" fill="#c9cfd8"/><rect x="64" y="222" width="8" height="12" rx="3" fill="#c9cfd8"/>
  <rect x="28" y="204" width="58" height="22" rx="11" fill="#dfe3ea" stroke="${stroke}" stroke-width="3.5"/>
  <rect x="36" y="209" width="42" height="5" rx="2.5" fill="#fff"/>`; }

  /* 出租车的格子纹理（url(#chk) 需要这个定义） */
  var PATTERN = `<defs><pattern id="chk" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#fff"/><rect width="9" height="9" fill="#2b3a4a"/><rect x="9" y="9" width="9" height="9" fill="#2b3a4a"/></pattern></defs>`;

  /* ================= car ================= */
  function art_car() {
    /* 老游戏把世界平移了 (300, 150)；这里用一层 <g> 补上。 */
    var T = '<g transform="translate(300 150)">';
    return {
      base: T + `
      <path d="M 42,205 C 40,165 62,138 118,122 L 172,108 Q 186,104 196,88 L 230,40 Q 240,24 266,24 L 346,24 Q 372,24 388,46 L 430,112 Q 480,126 480,176 L 480,196 Q 480,226 452,226 L 435,226 A 60 60 0 0 0 315,226 L 180,226 A 60 60 0 0 0 60,226 L 45,226 Q 42,226 42,214 Z"
        fill="#FFD34D" stroke="#E3A72F" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 283,100 L 283,216" fill="none" stroke="#E3A72F" stroke-width="3" stroke-linecap="round"/>
      <rect x="296" y="138" width="30" height="8" rx="4" fill="#E3A72F"/>
      <rect x="296" y="160" width="22" height="6" rx="3" fill="#fff3c4"/>
      <ellipse cx="186" cy="102" rx="12" ry="9" fill="#FFD34D" stroke="#E3A72F" stroke-width="3"/>
      <rect x="466" y="160" width="14" height="22" rx="5" fill="#FF8A65" stroke="#E3A72F" stroke-width="3"/>` + '</g>',
      parts: [
        { id: 'wheelF', name: '前轮', layer: 'under', art: T + WHEEL(120) + '</g>' },
        { id: 'wheelB', name: '后轮', layer: 'under', art: T + WHEEL(375) + '</g>' },
        { id: 'window', name: '车窗', layer: 'over', art: T + `
        <path d="M 204,92 L 236,46 Q 240,40 250,40 L 274,40 L 274,92 Z" fill="#dff3fb" stroke="#E3A72F" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 288,40 L 340,40 Q 358,40 368,56 L 392,92 L 288,92 Z" fill="#dff3fb" stroke="#E3A72F" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 250,48 L 240,70 M 334,46 L 318,72" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + '</g>' },
        { id: 'light', name: '车头灯', layer: 'over', art: T + `
        <circle cx="78" cy="163" r="17" fill="#fff6c9" stroke="#E3A72F" stroke-width="3.5"/><circle cx="74" cy="159" r="6" fill="#fff"/>
        <circle cx="62" cy="192" r="6.5" fill="#FF9A3C" stroke="#E3A72F" stroke-width="3"/>` + '</g>' },
        { id: 'bumper', name: '保险杠', layer: 'over', art: T + BUMPER('#a7aeb8') + '</g>' },
        { id: 'spoiler', name: '尾翼', layer: 'over', art: T + `
        <path d="M 398,120 Q 394,98 420,96 L 462,96 Q 478,96 478,110 L 478,120 Z" fill="#FFD34D" stroke="#E3A72F" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="450" cy="108" r="6" fill="#fff" stroke="#E3A72F" stroke-width="3"/>` + '</g>' },
      ]
    };
  }

  /* ================= taxi ================= */
  function art_taxi() {
    /* 老游戏把世界平移了 (300, 150)；这里用一层 <g> 补上。 */
    var T = '<g transform="translate(300 150)">';
    return {
      base: T + `${PATTERN}
      <path d="M 40,205 C 38,170 52,146 108,138 L 176,130 Q 190,128 200,112 L 226,56 Q 234,38 258,38 L 338,38 Q 360,38 370,56 L 396,112 Q 404,126 420,128 L 452,136 Q 480,142 480,176 L 480,196 Q 480,226 452,226 L 435,226 A 60 60 0 0 0 315,226 L 180,226 A 60 60 0 0 0 60,226 L 45,226 Q 40,226 40,214 Z"
        fill="#57B0E8" stroke="#2F7FBF" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 283,100 L 283,216" fill="none" stroke="#2F7FBF" stroke-width="3" stroke-linecap="round"/>
      <rect x="296" y="138" width="30" height="8" rx="4" fill="#2F7FBF"/>
      <rect x="296" y="160" width="22" height="6" rx="3" fill="#d9effc"/>
      <ellipse cx="186" cy="106" rx="12" ry="9" fill="#57B0E8" stroke="#2F7FBF" stroke-width="3"/>
      <rect x="47" y="158" width="22" height="18" rx="6" fill="#fff6c9" stroke="#2F7FBF" stroke-width="3"/>
      <rect x="466" y="160" width="14" height="22" rx="5" fill="#FF8A65" stroke="#2F7FBF" stroke-width="3"/>` + '</g>',
      parts: [
        { id: 'wheelF', name: '前轮', layer: 'under', art: T + WHEEL(120) + '</g>' },
        { id: 'wheelB', name: '后轮', layer: 'under', art: T + WHEEL(375) + '</g>' },
        { id: 'window', name: '车窗', layer: 'over', art: T + `
        <path d="M 208,104 L 232,56 Q 236,50 248,50 L 274,50 L 274,104 Z" fill="#dff3fb" stroke="#2F7FBF" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 288,50 L 336,50 Q 352,50 360,62 L 380,104 L 288,104 Z" fill="#dff3fb" stroke="#2F7FBF" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 248,58 L 238,80 M 330,56 L 314,82" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + '</g>' },
        { id: 'sign', name: '车顶灯', layer: 'over', art: T + `
        <rect x="272" y="14" width="60" height="26" rx="9" fill="#FFD34D" stroke="#E3A72F" stroke-width="3.5"/>
        <text x="302" y="33" text-anchor="middle" font-size="14" font-weight="700" font-family="Arial, sans-serif" fill="#5a4a1e">TAXI</text>` + '</g>' },
        { id: 'badge', name: '车门标识', layer: 'over', art: T + `
        <rect x="300" y="158" width="84" height="34" rx="10" fill="#fff" stroke="#2F7FBF" stroke-width="3"/>
        <rect x="306" y="171" width="72" height="18" fill="url(#chk)" class="ns"/>` + '</g>' },
        { id: 'bumper', name: '保险杠', layer: 'over', art: T + BUMPER('#2F7FBF') + '</g>' },
      ]
    };
  }

  /* ================= ship ================= */
  function art_ship() {
    /* 老游戏把世界平移了 (300, 150)；这里用一层 <g> 补上。 */
    var T = '<g transform="translate(300 150)">';
    return {
      base: T + `
      <path d="M 36,188 L 452,188 Q 474,188 462,212 L 440,250 Q 432,264 416,264 L 78,264 Q 64,264 58,252 L 26,214 Q 14,190 36,188 Z"
        fill="#FFD34D" stroke="#E3A72F" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 32,198 L 456,198" stroke="#F2B233" stroke-width="5" stroke-linecap="round"/>` + '</g>',
      overlay: T + `
      <path d="M 0,262 Q 20,250 40,262 T 80,262 T 120,262 T 160,262 T 200,262 T 240,262 T 280,262 T 320,262 T 360,262 T 400,262 T 440,262 T 480,262 L 480,300 L 0,300 Z" fill="#7CC5EC" stroke="#4FA9DD" stroke-width="3"/>
      <path d="M 20,278 Q 40,270 60,278 T 100,278 T 140,278 M 300,282 Q 320,274 340,282 T 380,282 T 420,282" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>` + '</g>',
      parts: [
        { id: 'cabin', name: '船舱', layer: 'over', art: T + `
        <path d="M 146,192 L 146,150 Q 146,138 158,138 L 352,138 Q 364,138 364,150 L 364,192 Z" fill="#fff" stroke="#b9bfc8" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 196,138 L 196,104 Q 196,94 206,94 L 306,94 Q 316,94 316,104 L 316,138 Z" fill="#fff" stroke="#b9bfc8" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="328" y="156" width="22" height="16" rx="4" fill="#dff3fb" stroke="#b9bfc8" stroke-width="2"/>` + '</g>' },
        { id: 'funnel', name: '烟囱', layer: 'over', art: T + `
        <rect x="238" y="50" width="38" height="50" rx="8" fill="#FF8A65" stroke="#D9663F" stroke-width="3.5"/>
        <rect x="238" y="50" width="38" height="14" rx="7" fill="#3F5F8A" stroke="#3F5F8A" stroke-width="3"/>` + '</g>' },
        { id: 'ring', name: '救生圈', layer: 'over', art: T + `
        <circle cx="182" cy="166" r="19" fill="#fff" stroke="#E85555" stroke-width="3"/>
        <path d="M 168.6,152.6 A 19 19 0 0 1 195.4,152.6 L 187,161 A 7 7 0 0 0 177,161 Z" fill="#E85555"/>
        <path d="M 195.4,152.6 A 19 19 0 0 1 195.4,179.4 L 187,171 A 7 7 0 0 0 187,161 Z" fill="#E85555"/>
        <path d="M 195.4,179.4 A 19 19 0 0 1 168.6,179.4 L 177,171 A 7 7 0 0 0 187,171 Z" fill="#E85555"/>
        <path d="M 168.6,179.4 A 19 19 0 0 1 168.6,152.6 L 177,161 A 7 7 0 0 0 177,171 Z" fill="#E85555"/>
        <circle cx="182" cy="166" r="7" fill="#dff3fb" stroke="#E85555" stroke-width="2"/>` + '</g>' },
        { id: 'ports', name: '舷窗', layer: 'over', art: T + [150, 215, 280, 345].map(x => `<circle cx="${x}" cy="226" r="9" fill="#dff3fb" stroke="#E3A72F" stroke-width="3"/><circle cx="${x - 3}" cy="223" r="2" fill="#fff"/>`).join('') + '</g>' },
        { id: 'mast', name: '桅杆', layer: 'over', art: T + `
        <rect x="300" y="40" width="72" height="110" class="hit"/>
        <path d="M 336,142 L 336,56" stroke="#3F5F8A" stroke-width="7" stroke-linecap="round"/>
        <path d="M 318,72 L 354,72" stroke="#3F5F8A" stroke-width="5" stroke-linecap="round"/>
        <circle cx="336" cy="56" r="6" fill="#FFD34D" stroke="#D9663F" stroke-width="3"/>` + '</g>' },
        { id: 'flag', name: '小旗帜', layer: 'over', art: T + `
        <rect x="334" y="54" width="56" height="32" class="hit"/>
        <path d="M 340,60 L 382,70 L 340,80 Z" fill="#FF6B6B" stroke="#D9484B" stroke-width="3" stroke-linejoin="round"/>` + '</g>' },
      ]
    };
  }

  /* ================= plane ================= */
  function art_plane() {
    /* 老游戏把世界平移了 (300, 150)；这里用一层 <g> 补上。 */
    var T = '<g transform="translate(300 150)">';
    return {
      baseUnder: T + FAR_WHEELS() + '</g>',
      base: T + `
      <path d="M 96,114 Q 30,114 30,150 Q 30,186 96,186 Z" fill="#FF8A7A" stroke="#D9663F" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 42,136 Q 36,150 42,164" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>` + '</g>',
      parts: [
        { id: 'body', name: '机身', layer: 'over', z: 2, dragScale: 0.6, art: T + `
        <path d="M 86,120 L 320,120 C 370,120 410,136 436,141 Q 444,143 444,150 Q 444,157 436,159 C 410,164 370,180 320,180 L 86,180 A 30 30 0 0 1 86,120 Z"
          fill="#BFE3F8" stroke="#3F8FCF" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 106,126 L 138,126 Q 150,126 148,138 L 146,146 L 108,146 Z" fill="#fff" stroke="#3F8FCF" stroke-width="3" stroke-linejoin="round"/>
        <path d="M 112,131 L 126,131" fill="none" stroke="#BFE3F8" stroke-width="4" stroke-linecap="round"/>
        <rect x="100" y="166" width="240" height="7" rx="3.5" fill="#FFD34D"/>` + '</g>' },
        { id: 'wingL', name: '左翼', layer: 'under', z: 1, art: T + `
        <path d="M 268,140 L 336,140 Q 348,138 342,124 L 302,46 Q 296,32 282,40 L 230,78 Q 220,86 228,98 L 266,136 Z"
          fill="#FFBFB2" stroke="#D9663F" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 262,100 L 296,52" fill="none" stroke="#FFD34D" stroke-width="5" stroke-linecap="round"/>` + '</g>' },
        { id: 'wingR', name: '右翼', layer: 'over', z: 3, art: T + `
        <path d="M 268,138 L 330,138 Q 342,140 350,150 L 392,214 Q 402,228 388,234 L 338,246 Q 324,248 316,236 L 268,170 Z"
          fill="#FF9A8B" stroke="#D9663F" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 302,176 L 348,222" fill="none" stroke="#FFD34D" stroke-width="5" stroke-linecap="round"/>` + '</g>' },
        { id: 'tail', name: '尾翼', layer: 'under', z: 1, art: T + `
        <path d="M 396,146 L 414,84 Q 418,70 432,74 L 452,82 Q 462,86 458,100 L 440,146 Z"
          fill="#FF9A8B" stroke="#D9663F" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 422,88 L 446,97" fill="none" stroke="#FFD34D" stroke-width="5" stroke-linecap="round"/>
        <path d="M 404,160 L 444,160 L 470,200 Q 476,210 464,212 L 440,214 Q 430,214 426,204 L 404,172 Z"
          fill="#FF9A8B" stroke="#D9663F" stroke-width="4" stroke-linejoin="round"/>` + '</g>' },
        { id: 'windows', name: '机舱窗户', layer: 'over', z: 4, art: T + [170, 208, 246].map(x => `<circle cx="${x}" cy="150" r="14" fill="#fff" stroke="#F2B233" stroke-width="5"/><circle cx="${x - 4}" cy="146" r="3.5" fill="#BFE3F8"/>`).join('') + '</g>' },
      ]
    };
  }

  /* ================= truck ================= */
  function art_truck() {
    /* 老游戏把世界平移了 (300, 150)；这里用一层 <g> 补上。 */
    var T = '<g transform="translate(300 150)">';
    return {
      baseUnder: T + FAR_WHEELS() + '</g>',
      base: T + `<rect x="434" y="230" width="46" height="16" rx="8" fill="#C74A3C" stroke="#A83E33" stroke-width="3"/>` + '</g>',
      parts: [
        { id: 'body', name: '车身', layer: 'over', z: 1, dragScale: 0.6, art: T + `
        <path d="M 56,228 L 56,208 Q 56,166 80,148 L 98,134 Q 108,126 122,126 L 176,126 Q 194,126 202,142 L 218,172 Q 222,178 232,178 L 440,178 Q 478,182 478,206 L 478,214 Q 478,228 462,228 Z"
          fill="#F2665A" stroke="#C74A3C" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 106,170 L 114,148 Q 118,140 128,140 L 160,140 Q 170,140 172,150 L 176,170 Z"
          fill="#dff3fb" stroke="#C74A3C" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 132,148 L 126,162 M 154,146 L 150,160" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
        <path d="M 200,180 L 200,228" fill="none" stroke="#C74A3C" stroke-width="3" stroke-linecap="round"/>
        <rect x="206" y="196" width="14" height="6" rx="3" fill="#fff" opacity=".85"/>
        <rect x="236" y="196" width="230" height="13" rx="6.5" fill="#fff" opacity=".8"/>
        <rect x="60" y="206" width="90" height="13" rx="6.5" fill="#FFE1DB"/>` + '</g>' },
        { id: 'wheels', name: '车轮', layer: 'under', z: 1, art: T + WHEEL(120) + WHEEL(375) + '</g>' },
        { id: 'ladder', name: '云梯', layer: 'over', z: 3, art: T + `
        <rect x="408" y="168" width="46" height="14" rx="6" fill="#FFD34D" stroke="#E3A72F" stroke-width="3.5"/>
        <g class="ladderB">
          <path d="M 439,156 L 259,54 L 241,86 L 421,188 Z" fill="#FFD34D" stroke="#E3A72F" stroke-width="4" stroke-linejoin="round"/>
          ${[0.12, 0.26, 0.40, 0.54, 0.68, 0.82].map(t =>
            `<path d="M ${(439 - 180 * t).toFixed(1)},${(156 - 102 * t).toFixed(1)} L ${(421 - 180 * t).toFixed(1)},${(188 - 102 * t).toFixed(1)}" fill="none" stroke="#E3A72F" stroke-width="5" stroke-linecap="round"/>`).join('')}
          <path d="M 433,160 L 253,58" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>
        </g>` + '</g>' },
        { id: 'light', name: '车灯', layer: 'over', z: 2, art: T + `
        <path d="M 124,126 L 124,112 Q 124,94 142,92 L 160,92 Q 178,94 178,112 L 178,126 Z"
          fill="#E85555" stroke="#B23A30" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="141" cy="106" r="6" fill="#ff9c94"/>
        <rect x="118" y="124" width="66" height="8" rx="4" fill="#C74A3C"/>
        <circle cx="62" cy="184" r="14" fill="#fff6c9" stroke="#C74A3C" stroke-width="3.5"/>
        <circle cx="58" cy="180" r="4.5" fill="#fff"/>` + '</g>' },
      ]
    };
  }

  /* ================= police ================= */
  function art_police() {
    /* 老游戏把世界平移了 (300, 150)；这里用一层 <g> 补上。 */
    var T = '<g transform="translate(300 150)">';
    return {
      baseUnder: T + FAR_WHEELS() + '</g>',
      base: T + `
      <rect x="26" y="200" width="52" height="22" rx="10" fill="#dfe3ea" stroke="#3F6FA8" stroke-width="3.5"/>
      <rect x="464" y="200" width="24" height="22" rx="8" fill="#dfe3ea" stroke="#3F6FA8" stroke-width="3.5"/>` + '</g>',
      parts: [
        { id: 'body', name: '车身主体', layer: 'over', z: 1, dragScale: 0.6, art: T + `
        <path d="M 42,228 L 42,206 Q 42,170 66,152 L 84,138 Q 94,130 108,130 L 118,116 Q 128,106 142,106 L 288,106 Q 306,106 316,120 L 344,158 Q 352,172 370,176 L 440,178 Q 478,182 478,206 L 478,214 Q 478,228 462,228 Z"
          fill="#F7FAFC" stroke="#3F6FA8" stroke-width="4" stroke-linejoin="round"/>
        <rect x="48" y="196" width="428" height="16" rx="8" fill="#4A8FD8"/>
        <path d="M 204,172 L 204,228" fill="none" stroke="#3F6FA8" stroke-width="3" stroke-linecap="round"/>
        <rect x="210" y="184" width="14" height="6" rx="3" fill="#3F6FA8"/>
        <circle cx="62" cy="184" r="13" fill="#fff6c9" stroke="#3F6FA8" stroke-width="3.5"/>
        <circle cx="58" cy="180" r="4" fill="#fff"/>` + '</g>' },
        { id: 'wheels', name: '车轮', layer: 'under', z: 1, art: T + WHEEL(120) + WHEEL(375) + '</g>' },
        { id: 'beacon', name: '车顶警灯', layer: 'over', z: 4, art: T + `
        <rect x="184" y="98" width="64" height="10" rx="5" fill="#2F5F95"/>
        <g class="beaconB">
          <path class="beaconBlue" d="M 188,98 L 188,86 Q 188,76 198,76 L 212,76 Q 222,76 222,86 L 222,98 Z"
            fill="#4FA9DD" stroke="#2F7FBF" stroke-width="3.5" stroke-linejoin="round"/>
          <path class="beaconRed" d="M 222,98 L 222,86 Q 222,76 232,76 L 246,76 Q 256,76 256,86 L 256,98 Z"
            fill="#E85555" stroke="#B23A30" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M 196,84 L 202,80 M 230,84 L 236,80" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".65"/>
        </g>` + '</g>' },
        { id: 'windows', name: '车窗', layer: 'over', z: 2, art: T + `
        <path d="M 126,158 L 136,126 Q 140,116 152,116 L 184,116 L 184,158 Z"
          fill="#dff3fb" stroke="#3F6FA8" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 198,116 L 280,116 Q 292,116 300,126 L 320,158 L 198,158 Z"
          fill="#dff3fb" stroke="#3F6FA8" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 154,124 L 146,146 M 216,124 L 206,146" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + '</g>' },
        { id: 'badge', name: '车门标识', layer: 'over', z: 3, art: T + `
        <rect x="236" y="172" width="96" height="34" rx="9" fill="#fff" stroke="#3F6FA8" stroke-width="3.5"/>
        <circle cx="250" cy="189" r="6" fill="#FFD34D" stroke="#E3A72F" stroke-width="2"/>
        <text x="288" y="195" text-anchor="middle" font-size="15" font-weight="900" font-family="Arial, sans-serif" fill="#2F7FBF">POLICE</text>` + '</g>' },
      ]
    };
  }

  /* ================= lorry ================= */
  function art_lorry() {
    /* 老游戏把世界平移了 (300, 150)；这里用一层 <g> 补上。 */
    var T = '<g transform="translate(300 150)">';
    return {
      baseUnder: T + FAR_WHEELS() + '</g>',
      base: T + `
      <rect x="26" y="196" width="48" height="20" rx="9" fill="#dfe3ea" stroke="#5FA352" stroke-width="3.5"/>
      <rect x="432" y="216" width="46" height="14" rx="7" fill="#8FA3B8" stroke="#6E8296" stroke-width="3"/>` + '</g>',
      parts: [
        { id: 'cab', name: '车头', layer: 'over', z: 2, art: T + `
        <path d="M 44,214 L 44,172 Q 44,128 90,128 L 148,128 Q 166,128 176,144 L 192,172 Q 196,180 204,182 L 204,214 Z"
          fill="#8FD98A" stroke="#5FA352" stroke-width="4" stroke-linejoin="round"/>
        <rect x="44" y="196" width="152" height="12" rx="6" fill="#5FA352" opacity=".55"/>
        <path d="M 96,182 L 96,214" fill="none" stroke="#5FA352" stroke-width="3" stroke-linecap="round"/>
        <rect x="102" y="188" width="13" height="6" rx="3" fill="#fff" opacity=".85"/>` + '</g>' },
        { id: 'cargo', name: '货箱', layer: 'over', z: 1, dragScale: 0.75, art: T + `
        <rect x="196" y="64" width="272" height="150" rx="12" fill="#F5F8FB" stroke="#8FA3B8" stroke-width="4"/>
        ${[240, 284, 328, 372, 416].map(x =>
          `<path d="M ${x},78 L ${x},200" stroke="#E3EBF2" stroke-width="7" stroke-linecap="round"/>`).join('')}
        <rect x="208" y="186" width="248" height="16" rx="8" fill="#CFEBC8"/>
        <circle cx="228" cy="100" r="13" fill="#FFD34D" stroke="#E3A72F" stroke-width="3"/>` + '</g>' },
        { id: 'wheels', name: '车轮', layer: 'under', z: 1, art: T + WHEEL(120) + WHEEL(375) + '</g>' },
        { id: 'windows', name: '车窗', layer: 'over', z: 3, art: T + `
        <path d="M 62,166 L 70,144 Q 74,136 86,136 L 106,136 L 106,166 Z"
          fill="#dff3fb" stroke="#5FA352" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 118,136 L 146,136 Q 158,136 162,148 L 166,166 L 118,166 Z"
          fill="#dff3fb" stroke="#5FA352" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 82,144 L 76,158 M 132,144 L 126,158" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + '</g>' },
        { id: 'mirror', name: '后视镜', layer: 'over', z: 4, art: T + `
        <rect x="22" y="94" width="52" height="54" class="hit"/>
        <path d="M 58,136 L 50,124" fill="none" stroke="#5FA352" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="46" cy="115" rx="11" ry="14" fill="#dff3fb" stroke="#5FA352" stroke-width="3.5"/>
        <path d="M 42,108 L 40,122" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>` + '</g>' },
      ]
    };
  }

  /* ================= excavator（挖掘机，手写新增） ================= */
  /* 轮子画成横向椭圆：AI 插画里车轮比车身宽、只露出底盘下沿一截，
     矢量形状要和它对齐，切出来的「车轮」零件才落在车轮上。 */
  function EXCAVATOR_WHEEL(cx, rx) { return `
  <ellipse cx="${cx}" cy="251" rx="${rx}" ry="54" fill="#3a3f47" stroke="#22262b" stroke-width="4"/>
  <ellipse cx="${cx}" cy="259" rx="30" ry="17" fill="#e9ecf0" stroke="#b8bec8" stroke-width="3"/>
  <ellipse cx="${cx}" cy="259" rx="11" ry="6.5" fill="#b9c0ca"/>
  <path d="M ${cx - rx + 20},256 A ${rx - 14} 42 0 0 0 ${cx - 28},288" fill="none" stroke="#5c636d" stroke-width="5" stroke-linecap="round"/>`; }

  function art_excavator() {
    var T = '<g transform="translate(300 150)">';
    return {
      baseUnder: T + FAR_WHEELS() + '</g>',
      base: T + `
      <rect x="12" y="224" width="44" height="26" rx="11" fill="#dfe3ea" stroke="#a7aeb8" stroke-width="3.5"/>
      <rect x="18" y="230" width="24" height="5" rx="2.5" fill="#fff"/>
      <rect x="30" y="196" width="476" height="58" rx="22" fill="#FFD34D" stroke="#E3A72F" stroke-width="4"/>
      <path d="M 108,208 L 108,110 Q 108,66 152,66 L 244,66 Q 272,66 272,94 L 272,208 Z"
        fill="#FFD34D" stroke="#E3A72F" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 224,174 L 224,204" fill="none" stroke="#E3A72F" stroke-width="3" stroke-linecap="round"/>
      <rect x="232" y="184" width="16" height="7" rx="3.5" fill="#E3A72F"/>
      <path d="M 260,208 L 260,156 Q 260,128 288,128 L 422,128 Q 454,128 454,160 L 454,208 Z"
        fill="#FFD34D" stroke="#E3A72F" stroke-width="4" stroke-linejoin="round"/>
      <rect x="274" y="182" width="168" height="12" rx="6" fill="#F2B233" opacity=".55"/>
      <path d="M 392,146 L 434,146 M 392,158 L 434,158 M 392,170 L 434,170" fill="none" stroke="#E3A72F" stroke-width="4" stroke-linecap="round"/>
      <rect x="399" y="88" width="20" height="46" rx="7" fill="#c9cfd8" stroke="#8b929c" stroke-width="3.5"/>
      <rect x="393" y="82" width="32" height="13" rx="6.5" fill="#a7aeb8" stroke="#8b929c" stroke-width="3"/>` + '</g>',
      parts: [
        { id: 'wheels', name: '车轮', layer: 'under', z: 1, art: T + EXCAVATOR_WHEEL(120, 66) + EXCAVATOR_WHEEL(427, 59) + '</g>' },
        { id: 'window', name: '车窗', layer: 'over', z: 2, art: T + `
        <rect x="134" y="86" width="118" height="80" rx="18" fill="#dff3fb" stroke="#E3A72F" stroke-width="3.5"/>
        <path d="M 193,91 L 193,161" fill="none" stroke="#E3A72F" stroke-width="3" stroke-linecap="round"/>
        <path d="M 152,108 L 145,128 M 213,102 L 205,126" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + '</g>' },
        { id: 'arm', name: '挖臂', layer: 'over', z: 3, art: T + `
        <path d="M 114,188 L 82,112 Q 70,88 46,68 L 28,138" fill="none" stroke="#E3A72F" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 114,188 L 82,112 Q 70,88 46,68 L 28,138" fill="none" stroke="#FFD34D" stroke-width="36" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="114" cy="188" r="11" fill="#dfe3ea" stroke="#8b929c" stroke-width="3.5"/>
        <circle cx="46" cy="68" r="9" fill="#dfe3ea" stroke="#8b929c" stroke-width="3"/>` + '</g>' },
        { id: 'bucket', name: '铲斗', layer: 'over', z: 4, art: T + `
        <path d="M 40,112 L 66,128 Q 76,136 72,150 L 64,180 Q 58,198 36,200 L 8,196 Q -6,190 -4,174 L 4,138 Q 12,118 40,112 Z"
          fill="#FFD34D" stroke="#E3A72F" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 8,156 Q 28,148 50,154 L 44,180 Q 40,188 28,190 L 10,188 Q 2,186 4,172 Z" fill="#F2B233" opacity=".75"/>
        <path d="M 12,197 L 10,210 M 32,200 L 32,214 M 52,197 L 55,210" fill="none" stroke="#D99525" stroke-width="6" stroke-linecap="round"/>
        <path d="M 46,124 Q 60,134 62,156" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>` + '</g>' },
        { id: 'beacon', name: '警示灯', layer: 'over', z: 5, art: T + `
        <rect x="199" y="58" width="38" height="9" rx="4.5" fill="#c9cfd8" stroke="#8b929c" stroke-width="3"/>
        <path d="M 202,59 L 202,47 Q 202,34 216,34 Q 230,34 230,47 L 230,59 Z" fill="#FF9A3C" stroke="#D9663F" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M 209,47 L 213,41" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>` + '</g>' },
      ]
    };
  }

  /* ---- 注册 ---- */
  PH.Art.register('transport-car', art_car);
  PH.Art.register('transport-taxi', art_taxi);
  PH.Art.register('transport-ship', art_ship);
  PH.Art.register('transport-plane', art_plane);
  PH.Art.register('transport-truck', art_truck);
  PH.Art.register('transport-police', art_police);
  PH.Art.register('transport-lorry', art_lorry);
  PH.Art.register('transport-excavator', art_excavator);
})();
