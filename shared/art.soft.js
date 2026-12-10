/* =====================================================================
 * shared/art.soft.js —— 给「不走 parts.js 图元」的原始 SVG 补上质感层
 *
 * art.transport.js 由 tools/migrate_transport.py 机械生成（文件头注明勿手改），
 * 里面是直接写死的 SVG 字面量，拿不到 parts.js 的 gLit 高光。
 * 这里在它注册之后把每个载具图形包一层：凡是「既有填充又有描边」的封闭图形，
 * 都在它后面插一份只填 gLit 渐变的副本，效果与 parts.js 的 lit() 一致。
 * 图形本身一个字节都不改，所以重新跑生成脚本也不会冲突。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};
  var TAG = /<(path|rect|circle|ellipse|polygon)\b([^>]*)>/g;

  function lit(svg) {
    if (!svg) return svg;
    return svg.replace(TAG, function (m, tag, attrs) {
      /* 只处理「填充 + 描边」都有的封闭图形：纯色块、纯线条、剪影命中区都不动 */
      if (!/\sfill="[^"]+"/.test(attrs) || !/\sstroke="[^"]+"/.test(attrs)) return m;
      if (/fill="(none|url\()/.test(attrs)) return m;
      if (/class="[^"]*\b(hit|ns)\b/.test(attrs)) return m;
      var self = /\/$/.test(attrs);
      var geo = attrs.replace(/\/$/, '')
        .replace(/\sfill="[^"]*"/, '')
        .replace(/\sstroke="[^"]*"/, '')
        .replace(/\sstroke-width="[^"]*"/, '')
        .replace(/\sstroke-linejoin="[^"]*"/, '')
        .replace(/\sstroke-linecap="[^"]*"/, '');
      return m + '<' + tag + geo + ' fill="url(#gLit)" stroke="none"' + (self ? '/>' : '>');
    });
  }

  Object.keys(PH.Art.defs).forEach(function (id) {
    if (id.indexOf('transport-') !== 0) return;
    var fn = PH.Art.defs[id];
    PH.Art.register(id, function () {
      var a = fn();
      var out = {
        base: lit(a.base),
        parts: a.parts.map(function (p) {
          var q = {};
          Object.keys(p).forEach(function (k) { q[k] = p[k]; });
          q.art = lit(p.art);
          return q;
        })
      };
      if (a.baseUnder) out.baseUnder = lit(a.baseUnder);
      if (a.overlay) out.overlay = lit(a.overlay);
      return out;
    });
  });

  PH.Art.lit = lit;
})();
