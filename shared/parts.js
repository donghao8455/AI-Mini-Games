/* =====================================================================
 * shared/parts.js —— 参数化零件生成器
 * 目的：新增内容不再手写 SVG，保证画风自动统一（奶油马卡龙 + 粗线条圆角）
 * 用法：PH.Parts.<形状>(PH.Parts.theme.<配色>, ...) 返回 SVG 片段字符串
 * 坐标约定：图形以「自身中心为原点」绘制（bbox 中心≈0,0），
 *           需要放到画布某处时用 PH.Drag.makePart({home:{x,y}}) 定位。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  /* ---------------- 质感层 ----------------
   * gLit：每个封闭图形叠一层「左上高光 → 右下暗部」的渐变。用 objectBoundingBox，
   *       任何形状都自动适配，不用为每个图形单独写渐变。
   * fRough：feTurbulence + feDisplacementMap，让线条带一点手绘抖动，
   *       去掉「代码画出来的等宽直线」的僵硬感（由 base.css 挂到图层与零件上）。
   * 两个 id 放在文档级的隐藏 <svg> 里：inline SVG 的 url(#id) 是整篇文档解析的，
   * 卡片预览 / 奖励页 / 收藏册里那些独立 <svg> 也引用得到。 */
  var DEFS =
    '<linearGradient id="gLit" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#ffffff" stop-opacity=".55"/>' +
      '<stop offset=".4" stop-color="#ffffff" stop-opacity="0"/>' +
      '<stop offset=".6" stop-color="#3b2a1a" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#3b2a1a" stop-opacity=".18"/>' +
    '</linearGradient>' +
    '<filter id="fRough" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="1" seed="11" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G"/>' +
    '</filter>';

  function ensureDefs() {
    if (document.getElementById('ph-defs')) return;
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('id', 'ph-defs');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('width', '0');
    s.setAttribute('height', '0');
    s.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden';
    s.innerHTML = '<defs>' + DEFS + '</defs>';
    (document.body || document.documentElement).appendChild(s);
  }

  /* 封闭图形拆成三段：平涂 → 质感渐变 → 描边。
     拆开是为了让描边压在渐变之上，否则渐变会盖掉描边的内半边，线条发虚。 */
  function lit(tag, geo, fill, stroke, sw) {
    var hasFill = !!fill && fill !== 'none';
    var hasStroke = !!stroke && stroke !== 'none';
    var out = '<' + tag + ' ' + geo + ' fill="' + (hasFill ? fill : 'none') + '" stroke="none"/>';
    if (hasFill && hasStroke) out += '<' + tag + ' ' + geo + ' fill="url(#gLit)" stroke="none"/>';
    if (hasStroke) {
      out += '<' + tag + ' ' + geo + ' fill="none" stroke="' + stroke + '" stroke-width="' + (sw || PH.Parts.sw) +
        '" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    return out;
  }

  /* ---------------- 配色主题 ---------------- */
  PH.Parts = {
    theme: {
      blue:   { fill: '#8FCBEE', fill2: '#D9F0FC', line: '#2F7FBF', accent: '#FFD34D' },
      green:  { fill: '#A8D98A', fill2: '#E4F6DA', line: '#5EA24B', accent: '#FF9A6C' },
      pink:   { fill: '#FFB3C7', fill2: '#FFE1EA', line: '#E0708C', accent: '#FFE08A' },
      orange: { fill: '#FFCB8E', fill2: '#FFEBD2', line: '#D98A3C', accent: '#8FCBEE' },
      purple: { fill: '#C4B0EE', fill2: '#EDE6FB', line: '#7C63C4', accent: '#FFD34D' },
      yellow: { fill: '#FFD978', fill2: '#FFF1CE', line: '#E0A92F', accent: '#8FCBEE' },
      red:    { fill: '#FF9E9E', fill2: '#FFDCDC', line: '#D96A6A', accent: '#FFE08A' },
      cyan:   { fill: '#8FE3E0', fill2: '#D6F6F4', line: '#3FA8A4', accent: '#FFD978' },
      gray:   { fill: '#D7D2C8', fill2: '#F0EDE6', line: '#9C9486', accent: '#FFD34D' }
    },
    /* 通用描边宽度 */
    sw: 5,

    /* ---------------- 基础图元 ---------------- */
    circle: function (cx, cy, r, fill, stroke, sw) {
      return lit('circle', 'cx="' + cx + '" cy="' + cy + '" r="' + r + '"', fill, stroke, sw);
    },
    ellipse: function (cx, cy, rx, ry, fill, stroke, sw) {
      return lit('ellipse', 'cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"', fill, stroke, sw);
    },
    rect: function (x, y, w, h, r, fill, stroke, sw) {
      return lit('rect', 'x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"', fill, stroke, sw);
    },
    path: function (d, fill, stroke, sw) {
      return lit('path', 'd="' + d + '"', fill, stroke, sw);
    },
    poly: function (pts, fill, stroke, sw) {
      return lit('polygon', 'points="' + pts + '"', fill, stroke, sw);
    },
    g: function (inner) { return '<g>' + inner + '</g>'; },

    /* 五角星：顶点做圆角处理，尖角是「僵硬」最明显的来源 */
    star: function (cx, cy, r, fill, stroke, sw) {
      var pts = [], i, a, rr, d = '';
      for (i = 0; i < 10; i++) {
        a = -Math.PI / 2 + i * Math.PI / 5;
        rr = i % 2 === 0 ? r : r * 0.5;
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
      }
      var t = 0.3;
      for (i = 0; i < 10; i++) {
        var p = pts[(i + 9) % 10], v = pts[i], n = pts[(i + 1) % 10];
        d += (i === 0 ? 'M ' : 'L ') + (v[0] + (p[0] - v[0]) * t).toFixed(1) + ',' + (v[1] + (p[1] - v[1]) * t).toFixed(1) +
          ' Q ' + v[0].toFixed(1) + ',' + v[1].toFixed(1) + ' ' +
          (v[0] + (n[0] - v[0]) * t).toFixed(1) + ',' + (v[1] + (n[1] - v[1]) * t).toFixed(1) + ' ';
      }
      return PH.Parts.path(d + 'Z', fill, stroke, sw);
    },
    /* 爱心 */
    heart: function (cx, cy, s, fill, stroke, sw) {
      var d = 'M ' + cx + ',' + (cy + s * 0.75) +
        ' C ' + (cx - s * 1.2) + ',' + (cy - s * 0.25) + ' ' + (cx - s * 0.55) + ',' + (cy - s * 1.05) + ' ' + cx + ',' + (cy - s * 0.35) +
        ' C ' + (cx + s * 0.55) + ',' + (cy - s * 1.05) + ' ' + (cx + s * 1.2) + ',' + (cy - s * 0.25) + ' ' + cx + ',' + (cy + s * 0.75) + ' Z';
      return PH.Parts.path(d, fill, stroke, sw);
    },
    /* 云朵 */
    cloud: function (cx, cy, s, fill, stroke, sw) {
      var d = 'M ' + (cx - s) + ',' + (cy + s * 0.35) +
        ' a ' + (s * 0.55) + ',' + (s * 0.55) + ' 0 0 1 0.1,' + (-s * 0.95) +
        ' a ' + (s * 0.62) + ',' + (s * 0.62) + ' 0 0 1 ' + (s * 1.1) + ',' + (s * 0.12) +
        ' a ' + (s * 0.5) + ',' + (s * 0.5) + ' 0 0 1 ' + (s * 0.35) + ',' + (s * 0.72) + ' Z';
      return PH.Parts.path(d, fill, stroke, sw);
    },
    /* 叶子（可旋转） */
    leaf: function (cx, cy, len, wid, rot, fill, stroke, sw) {
      var d = 'M 0,0 C ' + (len * 0.35) + ',' + (-wid * 0.7) + ' ' + (len * 0.8) + ',' + (-wid * 0.6) + ' ' + len + ',0' +
        ' C ' + (len * 0.8) + ',' + (wid * 0.6) + ' ' + (len * 0.35) + ',' + (wid * 0.7) + ' 0,0 Z';
      return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')">' + PH.Parts.path(d, fill, stroke, sw) + '</g>';
    },
    /* 花 */
    flower: function (cx, cy, r, fill, stroke, sw) {
      var out = '', i;
      for (i = 0; i < 5; i++) {
        out += PH.Parts.ellipse(cx + Math.cos(-Math.PI / 2 + i * 2 * Math.PI / 5) * r * 0.62,
          cy + Math.sin(-Math.PI / 2 + i * 2 * Math.PI / 5) * r * 0.62, r * 0.42, r * 0.42, fill, stroke, sw);
      }
      return out + PH.Parts.circle(cx, cy, r * 0.36, '#FFD978', stroke, sw);
    },
    /* 眼睛（白底 + 瞳孔 + 高光） */
    eye: function (cx, cy, r, stroke) {
      return PH.Parts.circle(cx, cy, r, '#fff', stroke, 3.5) +
        PH.Parts.circle(cx + r * 0.12, cy + r * 0.1, r * 0.48, '#3A3F47', null, 0) +
        PH.Parts.circle(cx + r * 0.3, cy - r * 0.22, r * 0.16, '#fff', null, 0);
    },
    /* 微笑弧线 */
    smile: function (cx, cy, r, stroke, sw) {
      return '<path d="M ' + (cx - r) + ',' + cy + ' Q ' + cx + ',' + (cy + r * 1.2) + ' ' + (cx + r) + ',' + cy + '" fill="none" stroke="' + stroke + '" stroke-width="' + (sw || 4) + '" stroke-linecap="round"/>';
    },
    /* 腮红 */
    blush: function (cx, cy, r, fill) {
      return PH.Parts.ellipse(cx, cy, r, r * 0.65, fill, null, 0);
    },

    /* ---------------- 管道（连通机制） ---------------- */
    /* dirs: 'N','S','E','W' 的组合；size 为单元格边长
       填充用实色 T.fill：浅色填充在白底上几乎看不见，幼儿会以为格子里没有东西
       统一加 .pipe-body 类，连通后由 CSS 切换成绿色 */
    pipe: function (T, dirs, size, fill, stroke) {
      var h = size / 2, w = size * 0.22;
      fill = fill || T.fill; stroke = stroke || T.line;
      var out = '';
      var rect = function (x, y, ww, hh) {
        return '<rect class="pipe-body" x="' + x + '" y="' + y + '" width="' + ww + '" height="' + hh + '" rx="' + (w * 0.45) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="4"/>';
      };
      if (dirs.indexOf('N') >= 0) out += rect(-w, -h, w * 2, h);
      if (dirs.indexOf('S') >= 0) out += rect(-w, 0, w * 2, h);
      if (dirs.indexOf('W') >= 0) out += rect(-h, -w, h, w * 2);
      if (dirs.indexOf('E') >= 0) out += rect(0, -w, h, w * 2);
      out += '<circle class="pipe-body" cx="0" cy="0" r="' + (w * 1.15) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="4"/>';
      return out;
    },
    pipeSource: function (T, size) {
      return PH.Parts.g(PH.Parts.rect(-size * 0.32, -size * 0.32, size * 0.64, size * 0.64, size * 0.18, T.fill, T.line, 4) +
        PH.Parts.pipe(T, 'E', size));
    },
    pipeTarget: function (T, size) {
      return PH.Parts.g(PH.Parts.circle(0, 0, size * 0.34, T.accent, T.line, 4) +
        PH.Parts.pipe(T, 'W', size));
    },

    /* 电线（电路变体）：比管道细，颜色更暖，一眼能和管道区分 */
    wire: function (T, dirs, size, fill, stroke) {
      var h = size / 2, w = size * 0.13;
      fill = fill || '#FFD34D'; stroke = stroke || '#C99A2E';
      var out = '';
      var seg = function (x, y, ww, hh) {
        return '<rect class="wire-body" x="' + x + '" y="' + y + '" width="' + ww + '" height="' + hh + '" rx="' + (w * 0.6) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3.5"/>';
      };
      if (dirs.indexOf('N') >= 0) out += seg(-w, -h, w * 2, h);
      if (dirs.indexOf('S') >= 0) out += seg(-w, 0, w * 2, h);
      if (dirs.indexOf('W') >= 0) out += seg(-h, -w, h, w * 2);
      if (dirs.indexOf('E') >= 0) out += seg(0, -w, h, w * 2);
      out += '<circle class="wire-body" cx="0" cy="0" r="' + (w * 1.2) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3.5"/>';
      return out;
    },

    /* ---------------- 机械传动（齿轮） ---------------- */
    /* 齿轮：teeth 个齿，中心有轴孔 */
    gear: function (T, r, teeth, fill, stroke) {
      fill = fill || T.fill; stroke = stroke || T.line;
      var out = lit('circle', 'cx="0" cy="0" r="' + r + '"', fill, stroke, 4);
      var i, a;
      for (i = 0; i < teeth; i++) {
        a = -Math.PI / 2 + i * 2 * Math.PI / teeth;
        var tx = Math.cos(a) * (r + 7), ty = Math.sin(a) * (r + 7);
        out += lit('circle', 'cx="' + tx.toFixed(1) + '" cy="' + ty.toFixed(1) + '" r="8"', fill, stroke, 3.5);
      }
      out += lit('circle', 'cx="0" cy="0" r="' + (r * 0.34) + '"', '#FFF6E8', stroke, 4);
      out += lit('circle', 'cx="0" cy="0" r="' + (r * 0.14) + '"', stroke, null, 0);
      /* 辐条：转起来时能看出在转 */
      for (i = 0; i < 4; i++) {
        a = i * Math.PI / 4;
        out += '<path d="M 0,0 L ' + (Math.cos(a) * r * 0.72).toFixed(1) + ',' + (Math.sin(a) * r * 0.72).toFixed(1) +
          '" stroke="' + stroke + '" stroke-width="5" stroke-linecap="round" opacity=".55"/>';
      }
      return out;
    },
    /* 电机（动力源） */
    motor: function (T, r) {
      return lit('circle', 'cx="0" cy="0" r="' + r + '"', '#FFF6E8', T.line, 4) +
        lit('path', 'd="M ' + (-r * 0.5) + ',' + (r * 0.5) + ' L 0,' + (-r * 0.5) + ' L ' + (r * 0.5) + ',' + (r * 0.5) + ' Z"', T.accent, T.line, 3.5);
    },
    /* 灯泡（接通了会亮） */
    bulb: function (T, r) {
      return lit('circle', 'cx="0" cy="0" r="' + r + '"', '#FFF6C8', T.line, 4) +
        lit('path', 'd="M ' + (-r * 0.34) + ',' + (r * 0.7) + ' L ' + (r * 0.34) + ',' + (r * 0.7) + '"', null, T.line, 5) +
        lit('path', 'd="M ' + (-r * 0.3) + ',' + (r * 0.95) + ' L ' + (r * 0.3) + ',' + (r * 0.95) + '"', null, T.line, 5);
    },
    /* 电池 */
    battery: function (T, r) {
      return lit('rect', 'x="' + (-r * 0.7) + '" y="' + (-r) + '" width="' + (r * 1.4) + '" height="' + (r * 2) + '" rx="8"', T.fill, T.line, 4) +
        lit('rect', 'x="' + (-r * 0.3) + '" y="' + (-r * 1.2) + '" width="' + (r * 0.6) + '" height="' + (r * 0.25) + '" rx="4"', T.line, null, 0) +
        '<text x="0" y="' + (r * 0.35) + '" text-anchor="middle" font-size="' + (r * 0.9) + '" font-weight="700" fill="#fff">' + '+' + '</text>';
    },

    /* ---------------- 剪影（把任意图形渲染成影子） ----------------
     * 不改写源 SVG 属性（易碎），改用 CSS 覆盖：.sil * { fill/stroke: 统一色 }
     * 详见 shared/base.css 的 .sil 规则 */
    silhouette: function (svg) {
      return '<g class="sil">' + svg + '</g>';
    },

    ensureDefs: ensureDefs
  };

  /* 图形一被渲染就要能引用到 gLit / fRough，所以脚本一加载就把 defs 挂进文档 */
  ensureDefs();
})();
