/* =====================================================================
 * packs/sense.js —— 机制包：感官 / 视觉推理
 * 覆盖：M6 影子配对 + M11 声音配对 + M12 触感盲猜 + 情绪识别
 *
 * 两种模式：
 *   mode='match'（默认）给一个剪影，从候选里点出原形 → 视觉推理
 *   mode='emotion' 给一个情境图标，从候选里点出对应表情 → 情绪识别
 *
 * 约定：选错不给任何负面文字，只让卡片轻轻晃一下；选对立刻通关。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  PH.Packs.register('sense', {
    zh: '看一看', en: 'Look',

    create: function (ctx) {
      var lv = ctx.level;
      var mode = lv.mode || 'match';
      var en = PH.S.lang === 'en';
      var prompt = lv.prompt ? lv.prompt[en ? 'en' : 'zh'] : PH.t().shadowHint;

      /* ---- 中间区域：剪影 或 情境图标 ---- */
      if (mode === 'emotion') {
        /* 情境图标放在文字下方、候选卡片上方，别被卡片遮住 */
        PH.Scene.set('Base',
          '<text class="zone-label" x="540" y="104" style="font-size:26px">' + prompt + '</text>' +
          '<g transform="translate(540 232) scale(1.4)">' + PH.Art.item(lv.scene) + '</g>');
      } else {
        PH.Scene.set('Base',
          '<text class="zone-label" x="540" y="102" style="font-size:30px">' + prompt + '</text>' +
          '<g transform="translate(540 268) scale(1.5)">' + PH.Parts.silhouette(PH.Art.item(lv.target)) + '</g>');
      }

      /* ---- 下方候选：HTML 按钮，天然支持点击与触屏 ---- */
      var host = PH.$('#packOpts');
      if (host) {
        host.innerHTML = '';
        host.style.display = 'flex';
        (lv.options || []).forEach(function (oid) {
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
      PH.showHintText(PH.t().shadowHint, true);
      PH.AudioSys.hint();
      PH.VoiceSys.say('hint_voice');
      setTimeout(function () { PH.showHintText(null, false); }, 2600);
    },

    groupPreview: function (g) {
      if (g.preview) {
        var lvp = PH.Levels.get(g.preview);
        if (lvp) return this.levelPreview(lvp);
      }
      var same = PH.Levels.byGroup(g.id).filter(function (l) { return l.pack === g.pack; });
      var lv = same[0] || PH.Levels.byGroup(g.id)[0];
      return lv ? this.levelPreview(lv) : '';
    },
    levelPreview: function (lv) {
      var scene = lv.mode === 'emotion'
        ? '<g transform="translate(540 250) scale(0.9)">' + PH.Art.item(lv.scene) + '</g>'
        : '<g transform="translate(540 250) scale(0.9)">' + PH.Parts.silhouette(PH.Art.item(lv.target)) + '</g>';
      var opts = (lv.options || []).map(function (o, i) {
        return '<g transform="translate(' + (300 + i * 120) + ' 320) scale(0.72)">' + PH.Art.item(o) + '</g>';
      }).join('');
      return '<svg viewBox="180 180 700 260">' + scene + opts + '</svg>';
    },
    winPreview: function (lv) {
      var scene = lv.mode === 'emotion'
        ? '<g transform="translate(540 250) scale(0.9)">' + PH.Art.item(lv.scene) + '</g>'
        : '<g transform="translate(540 250) scale(0.9)">' + PH.Art.item(lv.target) + '</g>';
      var opts = (lv.options || []).map(function (o, i) {
        return '<g transform="translate(' + (300 + i * 120) + ' 320) scale(0.72)">' + PH.Art.item(o) + '</g>';
      }).join('');
      return '<svg viewBox="180 180 700 260">' + scene + opts + '</svg>';
    },
    slotPreview: function (lv) { return this.winPreview(lv); },
    slotSilhouette: function (lv) {
      return '<svg viewBox="180 180 700 260" class="sil">' + this.levelPreview(lv) + '</svg>';
    },
    relabel: function () {
      var host = PH.$('#packOpts');
      if (host) host.style.display = 'flex';
    }
  });
})();
