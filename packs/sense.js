/* =====================================================================
 * packs/sense.js —— 机制包：感官 / 视觉推理
 * 覆盖：M6 影子配对 + M11 声音配对 + M12 触感盲猜
 * 本关卡实现「影子配对」：上方给出剪影，下方三选一点出原图。
 * 约定：选错不给任何负面文字，只让卡片轻轻晃一下；选对立刻通关。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  PH.Packs.register('sense', {
    zh: '看一看', en: 'Look',

    create: function (ctx) {
      var lv = ctx.level;
      var T = PH.Parts.theme[lv.theme || 'orange'];
      var targetArt = PH.Art.item(lv.target);
      var options = lv.options || [];

      /* 提示文字放在标题正下方、剪影上方；候选卡片在底部，互不遮挡 */
      PH.Scene.set('Base',
        '<text class="zone-label" x="540" y="102" style="font-size:30px">' +
        (lv.prompt ? lv.prompt[PH.S.lang === 'en' ? 'en' : 'zh'] : PH.t().shadowHint) + '</text>' +
        '<g transform="translate(540 268) scale(1.5)">' + PH.Parts.silhouette(targetArt) + '</g>');

      /* 下方候选：HTML 按钮，天然支持点击与触屏 */
      var host = PH.$('#packOpts');
      if (host) {
        host.innerHTML = '';
        host.style.display = 'flex';
        options.forEach(function (oid) {
          var b = PH.el('button', 'opt');
          b.innerHTML = '<svg viewBox="-90 -90 180 180">' + PH.Art.item(oid) + '</svg>';
          b.setAttribute('aria-label', oid);
          b.addEventListener('click', function () {
            PH.AudioSys.init(); PH.AudioSys.click();
            if (oid === lv.target) {
              b.classList.add('picked');
              PH.AudioSys.snap();
              PH.VoiceSys.encourage();
              setTimeout(function () { ctx.onWin(); }, 450);
            } else {
              /* 选错：只是轻轻晃一下，不给任何负面反馈 */
              b.classList.add('shake');
              setTimeout(function () { b.classList.remove('shake'); }, 600);
            }
          });
          host.appendChild(b);
        });
      }
      ctx.setProgress(0, 1);
    },

    hint: function () {
      var lv = PH.currentLevel;
      var g = PH.$('#packOpts');
      if (!g) return;
      PH.showHintText(PH.t().shadowHint, true);
      PH.AudioSys.hint();
      PH.VoiceSys.say('hint_voice');
      setTimeout(function () { PH.showHintText(null, false); }, 2600);
    },

    groupPreview: function (g) {
      var lv = PH.Levels.byGroup(g.id)[0];
      return lv ? this.levelPreview(lv) : '';
    },
    levelPreview: function (lv) {
      var t = PH.Art.item(lv.target);
      var opts = (lv.options || []).map(function (o, i) {
        return '<g transform="translate(' + (300 + i * 120) + ' 320) scale(0.72)">' + PH.Art.item(o) + '</g>';
      }).join('');
      return '<svg viewBox="180 180 700 260">' +
        '<g transform="translate(540 250) scale(0.9)">' + PH.Parts.silhouette(t) + '</g>' + opts + '</svg>';
    },
    winPreview: function (lv) {
      var opts = (lv.options || []).map(function (o, i) {
        return '<g transform="translate(' + (300 + i * 120) + ' 320) scale(0.72)">' + PH.Art.item(o) + '</g>';
      }).join('');
      return '<svg viewBox="180 180 700 260">' +
        '<g transform="translate(540 250) scale(0.9)">' + PH.Art.item(lv.target) + '</g>' + opts + '</svg>';
    },
    slotPreview: function (lv) { return this.winPreview(lv); },
    slotSilhouette: function (lv) {
      return '<svg viewBox="180 180 700 260" class="sil">' + this.levelPreview(lv) + '</svg>';
    },
    relabel: function () {
      var lv = PH.currentLevel;
      if (!lv) return;
      var g = PH.$('#packOpts');
      if (g) g.style.display = 'flex';
    }
  });
})();
