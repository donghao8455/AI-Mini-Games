/* =====================================================================
 * packs/link.js —— 机制包：连通 / 因果
 * 覆盖：M7 因果连通（管道接水 pipe / 电路接通 wire 两种变体）
 * （M8 机械传动在 machine 包独立实现）
 * 玩法：把管道/线路放到网格格子里，让水源（或电源）接通终点。
 *       放上去的管子可以再拖回零件盘取回 —— 幼儿试错零压力。
 * 约定：接不通不报错、不变红，只是没有接上；接通了整条路径变成绿色并流动。
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  /* 方向 → [行偏移, 列偏移]：N 行-1 / S 行+1 / E 列+1 / W 列-1 */
  var DIRS = { N: [-1, 0], S: [1, 0], E: [0, 1], W: [0, -1] };
  var OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };

  PH.Packs.register('link', {
    zh: '接一接', en: 'Connect',

    create: function (ctx) {
      var lv = ctx.level;
      var g = lv.grid || { cols: 4, rows: 3, cell: 110, x: 320, y: 139 };
      var T = PH.Parts.theme[lv.theme || 'blue'];
      var cell = g.cell;
      var src = lv.source, tgt = lv.target;
      var pipes = lv.pipes || [];
      var self = this;
      /* 变体：pipe（管道接水，默认） / wire（电线接通，电池→灯泡） */
      var variant = lv.variant || 'pipe';
      var srcKind = (src && src.kind) || (variant === 'wire' ? 'battery' : 'source');
      var tgtKind = (tgt && tgt.kind) || (variant === 'wire' ? 'bulb' : 'target');
      var pieceArt = function (dirs, size) {
        return variant === 'wire' ? PH.Parts.wire(T, dirs, size) : PH.Parts.pipe(T, dirs, size);
      };
      var sourceArt = function (size) {
        return srcKind === 'battery' ? PH.Parts.battery(T, size * 0.5) : PH.Parts.pipeSource(T, size);
      };
      var targetArt = function (size) {
        return tgtKind === 'bulb' ? PH.Parts.bulb(T, size * 0.42) : PH.Parts.pipeTarget(T, size);
      };

      function centerOf(r, c) {
        return { x: g.x + c * cell + cell / 2, y: g.y + r * cell + cell / 2 };
      }
      function key(r, c) { return r + ',' + c; }
      function inGrid(r, c) { return r >= 0 && r < g.rows && c >= 0 && c < g.cols; }

      /* ---- 网格底图 ---- */
      var bg = '';
      for (var r = 0; r < g.rows; r++) {
        for (var c = 0; c < g.cols; c++) {
          bg += '<rect class="cell" x="' + (g.x + c * cell + 5) + '" y="' + (g.y + r * cell + 5) + '" width="' + (cell - 10) + '" height="' + (cell - 10) + '" rx="12"/>';
        }
      }
      /* 水源与终点 */
      var sc = centerOf(src.r, src.c), tc = centerOf(tgt.r, tgt.c);
      bg += '<g class="fixed" data-cell="' + key(src.r, src.c) + '" transform="translate(' + sc.x + ' ' + sc.y + ')">' + sourceArt(cell) + '</g>';
      bg += '<g class="fixed" id="linkTarget" data-cell="' + key(tgt.r, tgt.c) + '" transform="translate(' + tc.x + ' ' + tc.y + ')">' + targetArt(cell) + '</g>';
      PH.Scene.set('Base', bg);

      /* ---- 状态 ---- */
      var placed = {};      // "r,c" -> { part, dirs }
      var partDirs = {};    // part.id -> dirs
      var connected = {};   // "r,c" -> true（已通水）

      function dirsAt(r, c) {
        var kk = key(r, c);
        if (kk === key(src.r, src.c)) return src.dir;
        if (kk === key(tgt.r, tgt.c)) return tgt.dir;
        var p = placed[kk];
        return p ? p.dirs : '';
      }
      function linked(a, b, dir) {
        return dirsAt(a.r, a.c).indexOf(dir) >= 0 && dirsAt(b.r, b.c).indexOf(OPP[dir]) >= 0;
      }
      /* 从水源做一次广搜，标记所有连通的格子 */
      function recompute() {
        connected = {};
        var q = [{ r: src.r, c: src.c }];
        connected[key(src.r, src.c)] = true;
        while (q.length) {
          var cur = q.shift();
          Object.keys(DIRS).forEach(function (d) {
            var nr = cur.r + DIRS[d][0], nc = cur.c + DIRS[d][1];
            if (!inGrid(nr, nc)) return;
            var kk = key(nr, nc);
            if (connected[kk]) return;
            if (!linked(cur, { r: nr, c: nc }, d)) return;
            connected[kk] = true;
            q.push({ r: nr, c: nc });
          });
        }
        /* 给连通的管子加绿色 */
        Object.keys(placed).forEach(function (kk) {
          placed[kk].part.el.classList.toggle('ok', !!connected[kk]);
        });
        /* 电路变体：接通后灯泡亮起来 */
        var bulb = PH.$('#linkTarget');
        if (bulb) bulb.classList.toggle('bulb-lit', !!connected[key(tgt.r, tgt.c)]);
        return !!connected[key(tgt.r, tgt.c)];
      }

      /* ---- 零件盘上的管道 ---- */
      var slots = PH.Drag.traySlots(pipes.length);
      pipes.forEach(function (dirs, i) {
        var part = PH.Drag.makePart({
          id: 'pipe' + i, name: dirs,
          art: pieceArt(dirs, cell), layer: 'over', z: i,
          home: slots[i], anchor: 'origin', dragScale: 0.85
        });
        part.placeK = 1;
        PH.Drag.addHitBox(part, cell, cell);
        partDirs[part.id] = dirs;
        PH.Drag.mount(part, i);
      });

      function cellAt(x, y) {
        var c = Math.floor((x - g.x) / cell), r = Math.floor((y - g.y) / cell);
        if (!inGrid(r, c)) return null;
        var kk = key(r, c);
        if (kk === key(src.r, src.c) || kk === key(tgt.r, tgt.c)) return null;   // 固定件不可占用
        if (placed[kk]) return null;                                             // 已有管子
        return { r: r, c: c };
      }

      PH.Drag.onBegin = function (part) {
        /* 把已放置的管道取回零件盘 */
        if (!part.snapped) return;
        var kk = part.data.cellKey;
        if (kk && placed[kk]) {
          delete placed[kk];
          part.data.cellKey = null;
          part.el.classList.remove('snapped', 'ok');
          part.snapped = false;
          recompute();
        }
      };
      PH.Drag.onHit = function (part, x, y) {
        var c = cellAt(x, y);
        return c ? { type: 'cell', cell: c } : null;
      };
      PH.Drag.onDrop = function (part, target) {
        var kk = key(target.cell.r, target.cell.c);
        placed[kk] = { part: part, dirs: partDirs[part.id] };
        part.data.cellKey = kk;
        var c = centerOf(target.cell.r, target.cell.c);
        part.snapTo = { x: c.x, y: c.y };
        part.placeK = 1;
        return 'accept';
      };
      var placedCount = 0;
      PH.Drag.onAccepted = function (part) {
        placedCount++;
        ctx.setProgress(placedCount, pipes.length);
        if (recompute()) {
          /* 接通了：让整条路径动起来 */
          Object.keys(connected).forEach(function (kk) {
            var p = placed[kk];
            if (p) p.part.el.classList.add('flow');
          });
          setTimeout(function () { ctx.onWin(); }, 800);
        }
      };
      ctx.setProgress(0, pipes.length);
      this._recompute = recompute;
      this._cell = cell;
    },

    hint: function () {
      var lv = PH.currentLevel;
      var src = lv.source;
      var g = lv.grid;
      /* 提示：从水源出发，照着已有管子往下接 */
      var part = PH.Drag.parts.filter(function (p) { return !p.snapped; })[0];
      if (!part) return;
      var c = { x: g.x + src.c * g.cell + g.cell / 2, y: g.y + src.r * g.cell + g.cell / 2 };
      PH.Drag.showHint(part);
      var hint = PH.Scene.layers.Hint;
      if (hint) {
        hint.innerHTML = '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + (g.cell * 0.55) + '" class="hint-ring"/>';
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
      if (!lv.source || !lv.target) return '';        // 不是本包的关卡
      var g = lv.grid || { cols: 4, rows: 3, cell: 110, x: 320, y: 139 };
      var T = PH.Parts.theme[lv.theme || 'blue'];
      var out = '<svg viewBox="300 120 480 300">';
      for (var r = 0; r < g.rows; r++) {
        for (var c = 0; c < g.cols; c++) {
          out += '<rect x="' + (g.x + c * g.cell + 5) + '" y="' + (g.y + r * g.cell + 5) + '" width="' + (g.cell - 10) + '" height="' + (g.cell - 10) + '" rx="12" fill="#fff" stroke="' + T.line + '" stroke-width="2.5"/>';
        }
      }
      var sc = { x: g.x + lv.source.c * g.cell + g.cell / 2, y: g.y + lv.source.r * g.cell + g.cell / 2 };
      var tc = { x: g.x + lv.target.c * g.cell + g.cell / 2, y: g.y + lv.target.r * g.cell + g.cell / 2 };
      out += '<g transform="translate(' + sc.x + ' ' + sc.y + ')">' + PH.Parts.pipeSource(T, g.cell) + '</g>';
      out += '<g transform="translate(' + tc.x + ' ' + tc.y + ')">' + PH.Parts.pipeTarget(T, g.cell) + '</g>';
      /* 已接好的管道示意：沿解出的路径画三段 */
      var path = [[lv.source.r, lv.source.c], [2, 1], [1, 1], [1, 2], [lv.target.r, lv.target.c]];
      var dirs = ['E', 'WN', 'SE', 'EW', 'W'];
      for (var i = 1; i < path.length - 1; i++) {
        var cc = { x: g.x + path[i][1] * g.cell + g.cell / 2, y: g.y + path[i][0] * g.cell + g.cell / 2 };
        out += '<g transform="translate(' + cc.x + ' ' + cc.y + ')">' + PH.Parts.pipe(T, dirs[i], g.cell) + '</g>';
      }
      out += '</svg>';
      return out;
    },
    winPreview: function (lv) { return this.levelPreview(lv); },
    slotPreview: function (lv) { return this.levelPreview(lv); },
    slotSilhouette: function (lv) {
      return '<svg viewBox="300 120 480 300" class="sil">' + this.levelPreview(lv) + '</svg>';
    }
  });
})();
