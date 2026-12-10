/* =====================================================================
 * shared/art.img.js —— 方案 B：把 AI 生成的插画位图接进现有矢量管线
 *
 * 现有代码全部以「SVG 字符串」为接口（art.base / art.parts[].art / PH.Art.item），
 * 所以这里不改动任何机制包，只把字符串里的矢量图元换成 <image>：
 *   - 关卡：整张插画对齐回画布坐标当底图（零件位置已淡出），零件从同一张图里切出来，
 *     拼回去像素级重合（切图见 tools/build_art_images.py）
 *   - 物品：位图按原矢量包围盒等比缩放并保持中心点，摆放位置不会跑
 * 数据来自 shared/img/art-data.js（由 build_art_images.py 生成）。
 *
 * 位图没有 fill / stroke，矢量那套 .ghost * / .sil * 的 CSS 覆盖对它无效，
 * 所以幽灵轮廓与剪影改用 SVG 滤镜（fGhost / fGhostNear / fGhostHint / fSil）。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};
  var D = PH.ArtData;
  if (!D) { console.warn('[art.img] 缺少 PH.ArtData，位图素材未启用'); return; }
  /* ?noimg=1：回到纯矢量（tools/dump_art.js 导出矢量版式时用） */
  if (/(^|[?&])noimg\b/.test(location.search)) return;

  /* ---------- 滤镜：幽灵轮廓（描边圈 + 淡填充）与剪影 ---------- */
  function ghostFilter(id, fill, line, op) {
    return '<filter id="' + id + '" x="-10%" y="-10%" width="120%" height="120%">' +
      '<feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="d"/>' +
      '<feFlood flood-color="' + line + '" result="c"/>' +
      '<feComposite in="c" in2="d" operator="in" result="ring"/>' +
      '<feFlood flood-color="' + fill + '" flood-opacity="' + op + '" result="f"/>' +
      '<feComposite in="f" in2="SourceAlpha" operator="in" result="body"/>' +
      '<feMerge><feMergeNode in="ring"/><feMergeNode in="body"/></feMerge>' +
      '</filter>';
  }
  var DEFS =
    /* 剪影：底图里零件位置是淡出的（alpha 偏低），先把 alpha 拉实再上色，剪影才是一整块 */
    '<filter id="fSil" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feComponentTransfer in="SourceAlpha" result="a">' +
        '<feFuncA type="linear" slope="8" intercept="-3"/>' +
      '</feComponentTransfer>' +
      '<feFlood flood-color="#B9B1A3"/>' +
      '<feComposite in2="a" operator="in"/>' +
    '</filter>' +
    ghostFilter('fGhost', '#ffffff', '#d2c9bd', 0.9) +
    ghostFilter('fGhostNear', '#e4f8e1', '#86d47c', 0.95) +
    ghostFilter('fGhostHint', '#e9fbe4', '#7ccb70', 0.95);

  (function ensureDefs() {
    if (document.getElementById('ph-img-defs')) return;
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('id', 'ph-img-defs');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('width', '0');
    s.setAttribute('height', '0');
    s.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden';
    s.innerHTML = '<defs>' + DEFS + '</defs>';
    (document.body || document.documentElement).appendChild(s);
  })();

  /* ---------- 图片地址 ----------
     优先用脚本自身路径推算 shared/img/（file:// 下同样成立）；
     单文件包里 src 已被打包脚本换成 data: URI，原样透传即可。 */
  var base = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/[^/]*$/, '') + 'img/' : '../../shared/img/';
  })();
  function href(src) { return /^(data:|https?:|\.\.?\/|\/)/.test(src) ? src : base + src; }
  function img(src, x, y, w, h) {
    return '<image href="' + href(src) + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>';
  }

  /* ---------- 物品 ---------- */
  var vecItem = PH.Art.item;
  PH.Art.item = function (id) {
    var it = D.items && D.items[id];
    if (!it) return vecItem(id);
    return img(it.src, it.cx - it.w / 2, it.cy - it.h / 2, it.w, it.h);
  };

  /* ---------- 拼装关卡 ---------- */
  var vecGet = PH.Art.get;
  PH.Art.get = function (id) {
    var L = D.levels && D.levels[id];
    if (!L) return vecGet(id);
    return {
      base: img(L.base.src, L.base.x, L.base.y, L.base.w, L.base.h),
      parts: L.parts.map(function (p) {
        return {
          id: p.id, name: p.name,
          art: img(p.src, p.x, p.y, p.w, p.h),
          /* 零件切块已经扣掉了压在它上面的东西，全部放上层也不会盖错 */
          layer: 'over',
          dragScale: p.dragScale || 1.06
        };
      })
    };
  };
})();
