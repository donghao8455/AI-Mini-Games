/* =====================================================================
 * packs/snap.js —— 机制包：吸附拼装
 * 覆盖：现有拼装玩法 + 身体/自我认知类内容
 * （M1 有序、M5 对称尚未实现：需要 order 字段与镜像目标点，见 docs/架构方案 §七）
 * 约定：零件 art 采用「坐标即最终位置」（与 vehicle-puzzle 一致），
 *       ghost 复用同一份 art，天然不会出现轮廓与实物错位。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  PH.Packs.register('snap', {
    zh: '拼一拼', en: 'Build',

    create: function (ctx) {
      var lv = ctx.level;
      var art = PH.Art.get(lv.art);
      if (!art) { console.warn('[snap] 缺少图形定义：' + lv.art); return; }
      PH.Scene.set('Base', art.base);
      if (art.baseUnder) PH.Scene.set('BaseUnder', art.baseUnder);
      if (art.overlay) PH.Scene.set('Over', art.overlay);

      var total = art.parts.length;
      var done = 0;
      var slots = PH.Drag.traySlots(total);
      var self = this;

      art.parts.forEach(function (p, i) {
        var part = PH.Drag.makePart({
          id: p.id, name: p.name, art: p.art, layer: p.layer || 'over', z: i,
          home: slots[i], dragScale: p.dragScale || 1.06
        });
        part.snapR = Math.max(85, Math.min(part.w, part.h) * 0.8);
        part.snapTo = { x: part.cx, y: part.cy };
        PH.Drag.addGhost(part, p.art, p.layer === 'under' ? 'GhostUnder' : 'GhostOver');
        PH.Drag.mount(part, i);
      });

      PH.Drag.onHit = function (part) {
        return PH.dist(part.center.x, part.center.y, part.cx, part.cy) <= part.snapR ? { type: 'target' } : null;
      };
      PH.Drag.onDrop = function () { return 'accept'; };
      PH.Drag.onAccepted = function () {
        done++;
        ctx.setProgress(done, total);
        if (done >= total) setTimeout(function () { ctx.onWin(); }, 500);
      };
      ctx.setProgress(0, total);
      this._parts = PH.Drag.parts;
    },

    hint: function () {
      var part = PH.Drag.parts.filter(function (p) { return !p.snapped; })[0];
      if (part) PH.Drag.showHint(part);
    },

    /* ---- 卡片 / 奖励 / 收藏 预览 ---- */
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
      var art = PH.Art.get(lv.art);
      if (!art) return '';
      var inner = art.base + art.parts.map(function (p) { return p.art; }).join('');
      return '<svg viewBox="250 150 560 320">' + inner + '</svg>';
    },
    winPreview: function (lv) {
      var art = PH.Art.get(lv.art);
      if (!art) return '';
      return '<svg viewBox="250 150 560 320">' + art.base + art.parts.map(function (p) { return p.art; }).join('') + '</svg>';
    },
    slotPreview: function (lv) { return this.levelPreview(lv); },
    slotSilhouette: function (lv) {
      var art = PH.Art.get(lv.art);
      if (!art) return '';
      return '<svg viewBox="250 150 560 320" class="sil">' + art.base + art.parts.map(function (p) { return p.art; }).join('') + '</svg>';
    },
    relabel: function () { if (this._parts) this._parts.forEach(function (p) { if (p.ghost) p.ghost.classList.remove('hint'); }); }
  });
})();
