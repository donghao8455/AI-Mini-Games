/* =====================================================================
 * packs/place.js —— 机制包：区域投放
 * 覆盖：M2 规律补全 + M3 分类投放 + M6 影子配对 + M9 路径规划
 * 交互：候选件从零件盘拖到「落点区」，落点区判定归属。
 * 判定只看归属对错，不看先后顺序；放错安静回位，绝不出现负面文字。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  PH.Packs.register('place', {
    zh: '投一投', en: 'Place',

    create: function (ctx) {
      var lv = ctx.level;
      var T = PH.Parts.theme[lv.theme || 'green'];
      var zones = lv.zones || [];
      var items = lv.items || [];
      var zoneFill = {}, zoneDone = {};
      var self = this;

      /* ---- 画落点区 ---- */
      var svg = zones.map(function (z) {
        var label = z.label[PH.S.lang === 'en' ? 'en' : 'zh'];
        return '<g class="zone" data-zone="' + z.id + '">' +
          '<rect class="zone-fill" x="' + (z.x - z.w / 2) + '" y="' + (z.y - z.h / 2) + '" width="' + z.w + '" height="' + z.h + '" rx="20"/>' +
          '<rect class="zone-box" x="' + (z.x - z.w / 2) + '" y="' + (z.y - z.h / 2) + '" width="' + z.w + '" height="' + z.h + '" rx="20"/>' +
          '<text class="zone-label" x="' + z.x + '" y="' + (z.y + z.h / 2 - 20) + '">' + label + '</text>' +
          '</g>';
      }).join('');
      PH.Scene.set('Base', svg);

      zones.forEach(function (z) { zoneFill[z.id] = 0; zoneDone[z.id] = 0; });

      function zoneAt(x, y) {
        for (var i = 0; i < zones.length; i++) {
          var z = zones[i];
          if (Math.abs(x - z.x) <= z.w / 2 + 30 && Math.abs(y - z.y) <= z.h / 2 + 30) return z;
        }
        return null;
      }
      function accepts(z, itemId) {
        return (z.accept && z.accept.indexOf(itemId) >= 0) || (lv.groups && lv.groups[z.id] && lv.groups[z.id].indexOf(itemId) >= 0);
      }
      /* 每个区内的摆放位（左右两列） */
      function slotIn(z, n) {
        var col = n % 2, row = Math.floor(n / 2);
        return { x: z.x + (col === 0 ? -z.w * 0.24 : z.w * 0.24), y: z.y - z.h * 0.12 + row * 66 };
      }

      /* ---- 候选件 ---- */
      var slots = PH.Drag.traySlots(items.length);
      items.forEach(function (it, i) {
        var part = PH.Drag.makePart({
          id: it.id, name: it.name || it.id,
          art: PH.Art.item(it.id), layer: 'over', z: i, home: slots[i],
          anchor: 'origin', dragScale: 0.9
        });
        part.placeK = 0.62;                       // 放进区里时缩小
        part.data.itemId = it.id;
        PH.Drag.addHitBox(part, 120, 120);         // 保证图形空白处也能抓住
        PH.Drag.mount(part, i);
      });

      var placed = 0;
      PH.Drag.onHit = function (part, x, y) {
        var z = zoneAt(x, y);
        return z ? { type: 'zone', zone: z } : null;
      };
      PH.Drag.onDrop = function (part, target) {
        var z = target.zone;
        if (!accepts(z, part.data.itemId)) return 'wait';
        var n = zoneFill[z.id]++;
        var s = slotIn(z, n);
        part.snapTo = { x: s.x, y: s.y };
        part.placeK = 0.62;
        return 'accept';
      };
      PH.Drag.onHover = function (part, x, y) {
        var hit = zoneAt(x, y);
        PH.$$('.zone').forEach(function (g) {
          g.classList.toggle('near', !!hit && g.getAttribute('data-zone') === hit.id);
        });
      };
      PH.Drag.onAccepted = function (part) {
        var z = zones.filter(function (q) { return accepts(q, part.data.itemId); })[0];
        placed++;
        ctx.setProgress(placed, items.length);
        if (z) {
          var g = PH.$('.zone[data-zone="' + z.id + '"]');
          if (g) g.classList.add('done');
        }
        PH.$$('.zone').forEach(function (g) { g.classList.remove('near'); });
        if (placed >= items.length) setTimeout(function () { ctx.onWin(); }, 500);
      };
      ctx.setProgress(0, items.length);
    },

    hint: function () {
      var lv = PH.currentLevel;
      var part = PH.Drag.parts.filter(function (p) { return !p.snapped; })[0];
      if (!part) return;
      var z = (lv.zones || []).filter(function (q) {
        return (q.accept && q.accept.indexOf(part.data.itemId) >= 0) ||
               (lv.groups && lv.groups[q.id] && lv.groups[q.id].indexOf(part.data.itemId) >= 0);
      })[0];
      if (z) {
        var g = PH.$('.zone[data-zone="' + z.id + '"]');
        if (g) g.classList.add('near');
      }
      PH.Drag.showHint(part);
    },

    groupPreview: function (g) {
      var lv = PH.Levels.byGroup(g.id)[0];
      return lv ? this.levelPreview(lv) : '';
    },
    levelPreview: function (lv) {
      var T = PH.Parts.theme[lv.theme || 'green'];
      var svg = (lv.zones || []).map(function (z) {
        return '<rect x="' + (z.x - z.w / 2) + '" y="' + (z.y - z.h / 2) + '" width="' + z.w + '" height="' + z.h + '" rx="20" fill="#fff" stroke="' + T.line + '" stroke-width="3"/>' +
          '<text class="zone-label" x="' + z.x + '" y="' + (z.y + z.h / 2 - 18) + '" style="font-size:22px">' + z.label[PH.S.lang === 'en' ? 'en' : 'zh'] + '</text>';
      }).join('');
      var items = (lv.items || []).map(function (it, i) {
        var x = 250 + i * 96;
        return '<g transform="translate(' + x + ' 430) scale(0.5)">' + PH.Art.item(it.id) + '</g>';
      }).join('');
      return '<svg viewBox="180 180 700 280">' + svg + items + '</svg>';
    },
    winPreview: function (lv) { return this.levelPreview(lv); },
    slotPreview: function (lv) { return this.levelPreview(lv); },
    slotSilhouette: function (lv) {
      return '<svg viewBox="180 180 700 280" class="sil">' + this.levelPreview(lv) + '</svg>';
    }
  });
})();
