/* =====================================================================
 * packs/place.js —— 机制包：区域投放
 * 覆盖：M2 规律补全(bin) + M3 分类投放(seq) + M10 数量配对(count)
 * （M6 影子配对已改在 sense 包实现；M9 路径规划尚未实现）
 *
 * 三种落点区类型（由关卡数据的 zones[].type 决定）：
 *   bin   分类投放：区里放哪几样都行，放满 accept 列表即完成
 *   seq   规律补全：一条序列，已填的槽固定，空槽（?）才是落点
 *   count 数量配对：区里要放满 need 个同类物品，边放边显示数量
 *
 * 判定只看归属对错，不看先后顺序；放错安静回位，绝不出现负面文字。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  PH.Packs.register('place', {
    zh: '投一投', en: 'Place',

    create: function (ctx) {
      var lv = ctx.level;
      var zones = lv.zones || [];
      var items = lv.items || [];
      var T = PH.Parts.theme[lv.theme || 'green'];
      var self = this;
      /* 归一化：没写 type 的区一律按分类区（bin）处理 */
      zones.forEach(function (z) { if (!z.type) z.type = 'bin'; });

      /* 每个区的计数与完成状态 */
      var zoneFill = {}, zoneDone = {};
      zones.forEach(function (z) { zoneFill[z.id] = 0; zoneDone[z.id] = false; });

      /* 物品的逻辑类别：优先用 kind，其次用 id */
      function kindOf(it) { return it.kind || it.id; }
      /* 区是否接纳该物品
         seq（规律补全）的接纳条件在「每个空槽的 accept」上，而不是区上 */
      function accepts(z, it) {
        var k = it.kind || it.id;
        if (z.type === 'seq') {
          return (z.slots || []).some(function (s) {
            return !s.item && (s.accept || []).indexOf(k) >= 0;
          });
        }
        var list = z.accept || [];
        for (var i = 0; i < list.length; i++) if (list[i] === k) return true;
        return false;
      }
      /* 区内的摆放位
         分类区：左右两列；数量区：上方一行横排（中间留给大数字） */
      function slotIn(z, n) {
        if (z.type === 'count') {
          var need = z.need || 1;
          var gap = Math.min(62, (z.w - 40) / Math.max(need, 1));
          var sx = z.x - (need - 1) * gap / 2 + n * gap;
          return { x: sx, y: z.y - z.h * 0.30 };
        }
        var col = n % 2, row = Math.floor(n / 2);
        return { x: z.x + (col === 0 ? -z.w * 0.24 : z.w * 0.24), y: z.y - z.h * 0.12 + row * 64 };
      }

      /* ---------------- 渲染落点区 ---------------- */
      var svg = '';
      zones.forEach(function (z) {
        if (z.type === 'seq') {
          /* 序列：每个槽一个方框，已填的显示图案，空槽显示 ? */
          (z.slots || []).forEach(function (s) {
            var box = '<rect class="zone-box" x="' + (s.x - 62) + '" y="' + (s.y - 62) + '" width="124" height="124" rx="20"/>' +
                      '<rect class="zone-fill" x="' + (s.x - 62) + '" y="' + (s.y - 62) + '" width="124" height="124" rx="20"/>';
            if (s.item) {
              box += '<g transform="translate(' + s.x + ' ' + s.y + ') scale(0.62)">' + PH.Art.item(s.item) + '</g>';
            } else {
              box += '<text class="zone-label" x="' + s.x + '" y="' + (s.y + 14) + '" style="font-size:52px">?</text>';
            }
            svg += '<g class="zone" data-zone="' + z.id + '" data-slot="' + (s.slotId || '') + '">' + box + '</g>';
          });
          if (z.label) {
            svg += '<text class="zone-label" x="' + z.x + '" y="' + (z.y - z.h / 2 + 4) + '" style="font-size:26px">' +
              z.label[PH.S.lang === 'en' ? 'en' : 'zh'] + '</text>';
          }
          return;
        }
        /* bin / count */
        var label = z.label ? z.label[PH.S.lang === 'en' ? 'en' : 'zh'] : '';
        svg += '<g class="zone" data-zone="' + z.id + '">' +
          '<rect class="zone-fill" x="' + (z.x - z.w / 2) + '" y="' + (z.y - z.h / 2) + '" width="' + z.w + '" height="' + z.h + '" rx="20"/>' +
          '<rect class="zone-box" x="' + (z.x - z.w / 2) + '" y="' + (z.y - z.h / 2) + '" width="' + z.w + '" height="' + z.h + '" rx="20"/>';
        if (z.type === 'count') {
          /* 数量区：大数字在中间偏下，已放入的实物排在上方一行 */
          svg += '<text class="zone-label" x="' + z.x + '" y="' + (z.y + 46) + '" style="font-size:62px">' + (z.need || 0) + '</text>';
          svg += '<g data-count-icons="' + z.id + '"></g>';
        } else if (label) {
          svg += '<text class="zone-label" x="' + z.x + '" y="' + (z.y + z.h / 2 - 18) + '">' + label + '</text>';
        }
        svg += '</g>';
      });
      PH.Scene.set('Base', svg);

      /* 数量区里已经放入的图标（随放置实时更新）
         统一排在数字下方一行，和玩家放进去的实物区分开 */
      function renderCountIcons(z) {
        var g = PH.Scene.layers.Base && PH.Scene.layers.Base.querySelector('[data-count-icons="' + z.id + '"]');
        if (!g) return;
        var html = '';
        var n = zoneFill[z.id];
        var startX = z.x - (n - 1) * 30;
        for (var i = 0; i < n; i++) {
          html += '<g transform="translate(' + (startX + i * 60) + ' ' + (z.y + z.h / 2 - 30) + ') scale(0.24)">' +
            PH.Art.item(z.countArt || (z.accept && z.accept[0]) || 'apple') + '</g>';
        }
        g.innerHTML = html;
      }

      /* ---------------- 候选件 ---------------- */
      var slots = PH.Drag.traySlots(items.length);
      items.forEach(function (it, i) {
        var part = PH.Drag.makePart({
          id: it.id, name: it.name || it.id,
          art: PH.Art.item(it.art || it.id), layer: 'over', z: i, home: slots[i],
          anchor: 'origin', dragScale: 0.9
        });
        part.placeK = 0.62;                       // 放进区里时缩小
        part.data.itemId = it.id;
        part.data.kind = kindOf(it);
        part.data.artId = it.art || it.id;
        PH.Drag.addHitBox(part, 120, 120);         // 保证图形空白处也能抓住
        PH.Drag.mount(part, i);
      });

      /* ---------------- 命中判定 ---------------- */
      function zoneAt(x, y) {
        for (var i = 0; i < zones.length; i++) {
          var z = zones[i];
          if (z.type === 'seq') {
            var list = z.slots || [];
            for (var j = 0; j < list.length; j++) {
              var s = list[j];
              if (!s.item && Math.abs(x - s.x) <= 78 && Math.abs(y - s.y) <= 78) {
                return { zone: z, slot: s, seq: true };
              }
            }
            continue;
          }
          if (Math.abs(x - z.x) <= z.w / 2 + 30 && Math.abs(y - z.y) <= z.h / 2 + 30) return { zone: z, slot: null, seq: false };
        }
        return null;
      }

      var placed = 0;
      /* 本关的进度总量：按区类型累加
         seq  = 空槽数；count = need 之和；bin = accept 之和 */
      function progressState() {
        var done = 0, total = 0;
        zones.forEach(function (z) {
          if (z.type === 'seq') {
            (z.slots || []).forEach(function (s) { total++; if (s.item) done++; });
          } else if (z.type === 'count') {
            total += z.need || 0;
            done += Math.min(zoneFill[z.id], z.need || 0);
          } else if (z.type === 'bin') {
            total += (z.accept || []).length;
            done += Math.min(zoneFill[z.id], (z.accept || []).length);
          }
        });
        return { done: done, total: total };
      }
      var total = progressState().total;
      PH.Drag.onHit = function (part, x, y) {
        var hit = zoneAt(x, y);
        return hit ? { type: 'zone', zone: hit.zone, slot: hit.slot, seq: hit.seq } : null;
      };
      PH.Drag.onDrop = function (part, target) {
        var z = target.zone;
        if (!accepts(z, part.data)) return 'wait';
        if (z.type === 'seq') {
          /* 序列：只有空槽能接，且要放对图案 */
          if (!target.slot || target.slot.item) return 'wait';
          if ((target.slot.accept || []).indexOf(part.data.kind) < 0) return 'wait';
          target.slot.item = part.data.artId;      // 记下这一格被填上了
          part.snapTo = { x: target.slot.x, y: target.slot.y };
          part.placeK = 0.62;
          return 'accept';
        }
        if (z.type === 'count') {
          /* 数量区：放满 need 个就完成，放满了不再接受 */
          if (zoneDone[z.id]) return 'wait';
          if (zoneFill[z.id] >= (z.need || 0)) return 'wait';
          var n = zoneFill[z.id]++;
          var s = slotIn(z, n);
          part.snapTo = { x: s.x, y: s.y };
          part.placeK = 0.62;
          return 'accept';
        }
        /* 分类区：同一种物品不重复放 */
        var dup = PH.Drag.parts.some(function (p) {
          return p !== part && p.snapped && p.data.zoneId === z.id && p.data.kind === part.data.kind;
        });
        if (dup) return 'wait';
        var m = zoneFill[z.id]++;
        var pos = slotIn(z, m);
        part.snapTo = { x: pos.x, y: pos.y };
        part.placeK = 0.62;
        return 'accept';
      };
      PH.Drag.onHover = function (part, x, y) {
        var hit = zoneAt(x, y);
        PH.$$('.zone').forEach(function (g) {
          g.classList.toggle('near', !!hit && g.getAttribute('data-zone') === hit.zone.id);
        });
      };
      PH.Drag.onAccepted = function (part) {
        var z = zones.filter(function (q) { return accepts(q, part.data); })[0];
        if (z) {
          part.data.zoneId = z.id;
          if (z.type === 'count') {
            if (zoneFill[z.id] >= (z.need || 0)) zoneDone[z.id] = true;
            renderCountIcons(z);
          } else if (z.type === 'bin') {
            if (zoneFill[z.id] >= (z.accept || []).length) zoneDone[z.id] = true;
          }
          var g = PH.$('.zone[data-zone="' + z.id + '"]');
          if (g && zoneDone[z.id]) g.classList.add('done');
        }
        placed++;
        var ps = progressState();
        ctx.setProgress(ps.done, ps.total);
        PH.$$('.zone').forEach(function (g) { g.classList.remove('near'); });
        if (self.isComplete()) setTimeout(function () { ctx.onWin(); }, 500);
      };
      /* 通关条件：按区类型分别判定（不是「所有候选件都放完」） */
      this.isComplete = function () {
        var all = true;
        zones.forEach(function (z) {
          if (z.type === 'seq') {
            var left = (z.slots || []).filter(function (s) { return !s.item; }).length;
            if (left > 0) all = false;
          } else if (z.type === 'count') {
            if (zoneFill[z.id] < (z.need || 0)) all = false;
          } else if (z.type === 'bin') {
            if (zoneFill[z.id] < (z.accept || []).length) all = false;
          }
        });
        return all;
      };
      ctx.setProgress(0, total);
      this._zones = zones;
      this._items = items;
      this._kindOf = kindOf;
      this._progressState = progressState;
    },

    hint: function () {
      var lv = PH.currentLevel;
      var part = PH.Drag.parts.filter(function (p) { return !p.snapped; })[0];
      if (!part) return;
      var zones = lv.zones || [];
      /* 找到该物品该去的区 */
      var target = null;
      for (var i = 0; i < zones.length; i++) {
        var z = zones[i];
        if (z.type === 'seq') {
          var s = (z.slots || []).filter(function (sl) { return !sl.item && (sl.accept || []).indexOf(part.data.kind) >= 0; })[0];
          if (s) { target = { z: z, s: s }; break; }
        } else {
          var list = z.accept || [];
          for (var k = 0; k < list.length; k++) if (list[k] === part.data.kind) { target = { z: z }; break; }
          if (target) break;
        }
      }
      if (target && target.z.type === 'seq' && target.s) {
        PH.Drag.showHintAt(target.s.x, target.s.y, 78);
        PH.showHintText(PH.t().hintText, true);
        PH.AudioSys.hint();
        PH.VoiceSys.say('hint_voice');
        setTimeout(function () { PH.showHintText(null, false); }, 2600);
        return;
      }
      if (target) {
        var g2 = PH.$('.zone[data-zone="' + target.z.id + '"]');
        if (g2) g2.classList.add('near');
      }
      PH.Drag.showHint(part);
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
      var T = PH.Parts.theme[lv.theme || 'green'];
      var out = '<svg viewBox="180 170 700 300">';
      (lv.zones || []).forEach(function (z) {
        if (z.type === 'seq') {
          (z.slots || []).forEach(function (s) {
            out += '<rect x="' + (s.x - 52) + '" y="' + (s.y - 52) + '" width="104" height="104" rx="16" fill="#fff" stroke="' + T.line + '" stroke-width="3"/>';
            if (s.item) out += '<g transform="translate(' + s.x + ' ' + s.y + ') scale(0.52)">' + PH.Art.item(s.item) + '</g>';
            else out += '<text class="zone-label" x="' + s.x + '" y="' + (s.y + 12) + '" style="font-size:42px">?</text>';
          });
          return;
        }
        out += '<rect x="' + (z.x - z.w / 2) + '" y="' + (z.y - z.h / 2) + '" width="' + z.w + '" height="' + z.h + '" rx="16" fill="#fff" stroke="' + T.line + '" stroke-width="3"/>';
        if (z.type === 'count') out += '<text class="zone-label" x="' + z.x + '" y="' + (z.y + 12) + '" style="font-size:34px">' + (z.need || 0) + '</text>';
        else if (z.label) out += '<text class="zone-label" x="' + z.x + '" y="' + (z.y + 10) + '" style="font-size:20px">' + z.label[PH.S.lang === 'en' ? 'en' : 'zh'] + '</text>';
      });
      (lv.items || []).forEach(function (it, i) {
        out += '<g transform="translate(' + (240 + i * 96) + ' 455) scale(0.44)">' + PH.Art.item(it.art || it.id) + '</g>';
      });
      out += '</svg>';
      return out;
    },
    winPreview: function (lv) { return this.levelPreview(lv); },
    slotPreview: function (lv) { return this.levelPreview(lv); },
    slotSilhouette: function (lv) {
      return '<svg viewBox="180 170 700 300" class="sil">' + this.levelPreview(lv) + '</svg>';
    }
  });
})();
