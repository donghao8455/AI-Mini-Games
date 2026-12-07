/* =====================================================================
 * packs/machine.js —— 机制包：机械传动（会动）
 * 覆盖：M8 会动的机械拼装 + M7 因果链的直观版
 *
 * 玩法：机器上有几个固定的「轴座」（虚线圆圈），把齿轮拖到轴座上。
 *       齿轮装对位置、并且和动力源或别的齿轮「咬合」时，整台机器真的会转起来。
 *       —— 孩子能直接看到「我把零件装对了 → 机器动起来了」的因果关系。
 *
 * 约定：
 *   - 放错（不是轴座 / 位置不对）安静回位，不给负面提示
 *   - 没连上也不报错，只是「还没转起来」
 *   - 咬合判定用「中心距 ≈ 两齿轮半径之和」，不用算齿形
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  var SPIN = 'spin';

  PH.Packs.register('machine', {
    zh: '装齿轮', en: 'Gears',

    create: function (ctx) {
      var lv = ctx.level;
      var T = PH.Parts.theme[lv.theme || 'blue'];
      var sockets = lv.sockets || [];      // 轴座：{ id, x, y, r, kind: 'gear'|'motor'|'bulb'|'battery' }
      var gears = lv.gears || [];          // 可拖拽的齿轮：{ id, r, teeth, art? }
      var self = this;

      /* ---- 机器底图：轴座画成虚线圆圈（虚位以待） ---- */
      var bg = sockets.map(function (s) {
        var rr = s.r || 60;
        var inner = '';
        if (s.kind === 'motor') inner = PH.Parts.motor(T, rr * 0.78);   // 与齿轮绘制半径一致，咬合时才真的贴上
        else if (s.kind === 'bulb') inner = PH.Parts.bulb(T, rr * 0.66);
        else if (s.kind === 'battery') inner = PH.Parts.battery(T, rr * 0.62);
        return '<g class="socket" data-socket="' + s.id + '">' +
          '<circle class="socket-ring" cx="' + s.x + '" cy="' + s.y + '" r="' + rr + '" fill="#FFFDF7" stroke="' + T.line + '" stroke-width="3.5" stroke-dasharray="9 7"/>' +
          /* 固定件的图形是以原点为中心画的，必须平移到轴座位置 */
          (inner ? '<g transform="translate(' + s.x + ' ' + s.y + ')">' + inner + '</g>' : '') +
          '<text class="zone-label" x="' + s.x + '" y="' + (s.y + rr + 26) + '" style="font-size:22px">' +
          (s.label ? s.label[PH.S.lang === 'en' ? 'en' : 'zh'] : '') + '</text></g>';
      }).join('');
      PH.Scene.set('Base', bg);

      /* ---- 可拖拽的齿轮 ---- */
      var slots = PH.Drag.traySlots(gears.length);
      gears.forEach(function (g, i) {
        var r = g.r || 56;
        var art = '<g class="gear-body">' + (g.art || PH.Parts.gear(T, r * 0.78, g.teeth || 10)) + '</g>';
        var part = PH.Drag.makePart({
          id: g.id, name: g.name || '齿轮',
          art: art, layer: 'over', z: i, home: slots[i],
          anchor: 'origin', dragScale: 0.9
        });
        part.placeK = 1;
        part.data.gearId = g.id;
        part.data.r = r;
        PH.Drag.addHitBox(part, r * 2.1, r * 2.1);
        PH.Drag.mount(part, i);
      });

      /* ---- 咬合判定：两个齿轮中心距 ≈ 「有效半径」之和 ----
         有效半径 = 齿轮实际画出来的大小（r * 0.78）；
         轴座圈的半径 s.r 就等于该轴座上齿轮的有效半径，
         这样「装上去看起来是咬合的」和「判定为咬合」是同一件事。 */
      var DRAW = 0.78;
      function meshed(a, b) {
        var d = PH.dist(a.x, a.y, b.x, b.y);
        var sum = (a.rr + b.rr) * 0.95;      // 留一点容差
        return Math.abs(d - sum) < 13;
      }

      /* 已经装好的齿轮（按轴座记录） */
      var mounted = {};     // socketId -> { part, rr, x, y }
      var powered = false;  // 动力源是否带动了齿轮

      function socketsOfKind(kind) {
        return sockets.filter(function (s) { return s.kind === kind; });
      }
      /* 从动力源出发广搜，看哪些齿轮被带动了 */
      function recompute() {
        var reach = {};
        var q = [];
        /* 电机是画在底图上的固定件，不需要「装」，它本身就是动力源 */
        socketsOfKind('motor').forEach(function (s) {
          reach[s.id] = true;
          q.push({ x: s.x, y: s.y, rr: s.r || 46, socketId: s.id });
        });
        var list = Object.keys(mounted).map(function (k) {
          var m = mounted[k]; m.socketId = k; return m;
        });
        while (q.length) {
          var cur = q.shift();
          list.forEach(function (o) {
            if (reach[o.socketId]) return;
            if (meshed(cur, o)) { reach[o.socketId] = true; q.push(o); }
          });
        }
        powered = Object.keys(reach).length > 1;
        /* 装上齿轮的轴座高亮 */
        sockets.forEach(function (s) {
          var g = PH.$('.socket[data-socket="' + s.id + '"]');
          if (!g) return;
          var on = !!mounted[s.id];
          g.classList.toggle('filled', on);
          g.classList.toggle('running', on && !!reach[s.id] && s.kind !== 'motor');
        });
        /* 被带动的齿轮转起来 */
        PH.Drag.parts.forEach(function (p) {
          var kk = p.data.socketId;
          if (!kk || !mounted[kk]) return;
          p.el.classList.toggle('running', !!reach[kk]);
        });
        return powered;
      }

      /* ---- 拖放判定 ---- */
      function socketAt(x, y) {
        for (var i = 0; i < sockets.length; i++) {
          var s = sockets[i];
          if (s.kind !== 'gear') continue;         // 只有齿轮轴座能放齿轮
          if (mounted[s.id]) continue;               // 已被占用
          if (PH.dist(x, y, s.x, s.y) <= (s.r || 46) * 1.25) return s;
        }
        return null;
      }

      PH.Drag.onHit = function (part, x, y) {
        var s = socketAt(x, y);
        return s ? { type: 'socket', socket: s } : null;
      };
      PH.Drag.onDrop = function (part, target) {
        var s = target.socket;
        /* 齿轮画出来的大小要和轴座圈差不多，才装得下 */
        var want = s.r || 46;
        if (Math.abs(part.data.r * DRAW - want) > 10) return 'wait';
        mounted[s.id] = { part: part, rr: part.data.r * DRAW, x: s.x, y: s.y };
        part.data.socketId = s.id;
        part.snapTo = { x: s.x, y: s.y };
        part.placeK = 1;
        return 'accept';
      };
      PH.Drag.onBegin = function (part) {
        /* 把装好的齿轮取下来 */
        if (!part.snapped) return;
        var kk = part.data.socketId;
        if (kk && mounted[kk]) {
          delete mounted[kk];
          part.data.socketId = null;
          part.el.classList.remove('snapped', 'running');
          part.snapped = false;
          recompute();
        }
      };

      var placed = 0;
      PH.Drag.onAccepted = function (part) {
        placed++;
        ctx.setProgress(placed, gears.length);
        recompute();
        /* 全部装好且真的转起来了 → 通关 */
        if (mountedCount() === gears.length && powered) {
          setTimeout(function () { ctx.onWin(); }, 900);
        }
      };
      function mountedCount() { return Object.keys(mounted).length; }
      ctx.setProgress(0, gears.length);
      this._recompute = recompute;
      this._mounted = mounted;
    },

    hint: function () {
      var lv = PH.currentLevel;
      var sockets = lv.sockets || [];
      var gears = lv.gears || [];
      /* 找一个还没装上的、还没被别的齿轮占用的轴座 */
      for (var i = 0; i < sockets.length; i++) {
        var s = sockets[i];
        if (s.kind !== 'gear') continue;
        var used = false;
        for (var j = 0; j < gears.length; j++) {
          var p = PH.Drag.parts.filter(function (x) { return x.data.gearId === gears[j].id; })[0];
          if (p && p.data.socketId === s.id) used = true;
        }
        if (used) continue;
        PH.Drag.showHintAt(s.x, s.y, (s.r || 60) * 0.95);
        PH.showHintText(PH.t().hintText, true);
        PH.AudioSys.hint();
        PH.VoiceSys.say('hint_voice');
        setTimeout(function () { PH.showHintText(null, false); }, 2600);
        return;
      }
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
      var T = PH.Parts.theme[lv.theme || 'blue'];
      var out = '<svg viewBox="230 130 620 350">';
      (lv.sockets || []).forEach(function (s) {
        out += '<circle cx="' + s.x + '" cy="' + s.y + '" r="' + (s.r || 60) + '" fill="#FFFDF7" stroke="' + T.line + '" stroke-width="3"/>';
        if (s.kind === 'motor') out += '<g transform="translate(' + s.x + ' ' + s.y + ')">' + PH.Parts.motor(T, (s.r || 46) * 0.78) + '</g>';
      });
      (lv.gears || []).forEach(function (g, i) {
        var r = g.r || 56;
        out += '<g transform="translate(' + (300 + i * 130) + ' 430) scale(0.85)">' +
          (g.art || PH.Parts.gear(T, r * 0.78, g.teeth || 10)) + '</g>';
      });
      out += '</svg>';
      return out;
    },
    winPreview: function (lv) {
      var T = PH.Parts.theme[lv.theme || 'blue'];
      var out = '<svg viewBox="230 130 620 350">';
      (lv.sockets || []).forEach(function (s) {
        out += '<circle cx="' + s.x + '" cy="' + s.y + '" r="' + (s.r || 60) + '" fill="#FFFDF7" stroke="' + T.line + '" stroke-width="3"/>';
      });
      (lv.gears || []).forEach(function (g, i) {
        var r = g.r || 56;
        out += '<g transform="translate(' + (300 + i * 130) + ' 430) scale(0.85)">' +
          (g.art || PH.Parts.gear(T, r * 0.78, g.teeth || 10)) + '</g>';
      });
      out += '</svg>';
      return out;
    },
    slotPreview: function (lv) { return this.winPreview(lv); },
    slotSilhouette: function (lv) {
      return '<svg viewBox="230 130 620 350" class="sil">' + this.levelPreview(lv) + '</svg>';
    }
  });
})();
