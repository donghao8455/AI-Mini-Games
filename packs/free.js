/* =====================================================================
 * packs/free.js —— 机制包：自由创作（多解）
 * 覆盖：M4 多解自由拼
 * 特点：没有唯一答案。零件放到画布上任意位置都算「放对了」，
 *       放完即可完成作品 —— 训练开放性思维与自我表达，而不是标准答案。
 * 约定：仍然不出现任何负面提示；超出画布会安静回位。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  PH.Packs.register('free', {
    zh: '自由拼', en: 'Free',

    create: function (ctx) {
      var lv = ctx.level;
      var b = lv.board || { x: 230, y: 130, w: 620, h: 350 };
      var pieces = lv.pieces || [];
      var T = PH.Parts.theme[lv.theme || 'purple'];

      /* 画布：一块柔和的创作区 */
      PH.Scene.set('Base',
        '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="28" fill="#fffdf7" stroke="' + T.line + '" stroke-width="3" stroke-dasharray="10 8" opacity=".95"/>' +
        '<circle cx="' + (b.x + 34) + '" cy="' + (b.y + 34) + '" r="9" fill="' + T.fill2 + '"/>' +
        '<circle cx="' + (b.x + 62) + '" cy="' + (b.y + 34) + '" r="9" fill="' + T.fill2 + '"/>');

      var slots = PH.Drag.traySlots(pieces.length);
      pieces.forEach(function (p, i) {
        var part = PH.Drag.makePart({
          id: p.id || ('piece' + i), name: p.name || '',
          art: PH.Art.item(p.art || p.id), layer: 'over', z: i, home: slots[i],
          anchor: 'origin', dragScale: 0.95
        });
        part.placeK = 1;
        part.data.artId = p.art || p.id;
        PH.Drag.addHitBox(part, 130, 130);
        PH.Drag.mount(part, i);
      });

      function inBoard(x, y) {
        return x > b.x - 20 && x < b.x + b.w + 20 && y > b.y - 20 && y < b.y + b.h + 20;
      }
      var placed = 0;
      PH.Drag.onHit = function (part, x, y) { return inBoard(x, y) ? { type: 'board' } : null; };
      PH.Drag.onDrop = function (part) {
        part.snapTo = { x: part.center.x, y: part.center.y };   // 落在哪就是哪，没有唯一答案
        part.placeK = 1;
        return 'accept';
      };
      PH.Drag.onAccepted = function () {
        placed++;
        ctx.setProgress(placed, pieces.length);
        if (placed >= pieces.length) {
          var btn = PH.$('#btnFreeDone');
          /* 必须给具体 display 值：置空会回落到 base.css 的 display:none */
          if (btn) { btn.style.display = 'inline-flex'; btn.classList.add('pulse'); }
        }
      };
      ctx.setProgress(0, pieces.length);
      var btn0 = PH.$('#btnFreeDone');
      if (btn0) { btn0.style.display = 'none'; btn0.classList.remove('pulse'); }

      /* ---- 作品存档：把每个零件的落点记下来，收藏页能回看 ---- */
      this.saveWork = function () {
        var b2 = lv.board || { x: 230, y: 130, w: 620, h: 350 };
        var list = PH.Drag.parts.filter(function (p) { return p.snapped; }).map(function (p) {
          return { art: p.data.artId || p.id, x: Math.round(p.center.x - b2.x), y: Math.round(p.center.y - b2.y) };
        });
        if (!PH.progress.works) PH.progress.works = {};
        PH.progress.works[lv.id] = { board: { w: b2.w, h: b2.h }, items: list };
        PH.saveP();
      };
      /* 通关后展示玩家自己的作品（而不是固定示意图） */
      this.onFinish = function () {
        var holder = PH.$('#rewardArt');
        if (!holder) return;
        var w = PH.progress.works && PH.progress.works[lv.id];
        if (!w) return;
        holder.innerHTML = this.slotPreview(lv);
        holder.className = 'vehicle hop';
      };
    },

    hint: function () {
      var part = PH.Drag.parts.filter(function (p) { return !p.snapped; })[0];
      if (part) PH.Drag.showHint(part);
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
      var pieces = (lv.pieces || []).map(function (p, i) {
        return '<g transform="translate(' + (250 + i * 120) + ' 300) scale(0.85)">' + PH.Art.item(p.art || p.id) + '</g>';
      }).join('');
      return '<svg viewBox="180 180 700 250">' + pieces + '</svg>';
    },
    winPreview: function (lv) { return this.levelPreview(lv); },
    slotPreview: function (lv) {
      /* 已通关：优先展示玩家自己做的作品（创造力的正反馈） */
      var w = PH.progress.works && PH.progress.works[lv.id];
      if (w && w.items && w.items.length) {
        var b = w.board || { w: 620, h: 350 };
        var inner = w.items.map(function (it) {
          return '<g transform="translate(' + it.x + ' ' + it.y + ') scale(0.8)">' + PH.Art.item(it.art) + '</g>';
        }).join('');
        return '<svg viewBox="0 0 ' + b.w + ' ' + b.h + '">' + inner + '</svg>';
      }
      return this.levelPreview(lv);
    },
    slotSilhouette: function (lv) {
      return '<svg viewBox="180 180 700 250" class="sil">' + this.levelPreview(lv) + '</svg>';
    }
  });
})();
