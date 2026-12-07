/* =====================================================================
 * shared/drag.js —— 通用拖拽与吸附原语
 * 供 5 个机制包共用：
 *   snap  用 art 自带的最终坐标（沿用 vehicle-puzzle 的「坐标即位置」约定）
 *   place 用 onHit 命中落点区、onDrop 判定归属
 *   free  不吸附，落到画布任意位置
 *   link  命中格子，onDrop 判断管道能否连接
 *   sense 不走拖拽（点击式），但复用同一套「零件」数据模型
 * 约定：所有机制都不出现负面提示，落点不对 → 安静回位（returnHome）
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  /* 零件盘槽位：左右两列交替摆放，最多 4 行 */
  PH.Drag = {
    parts: [], drag: null, layerSeq: 0,
    /* 机制包可覆盖的钩子 */
    onHit: null,      // (part, x, y) -> target | null
    onDrop: null,     // (part, target) -> 'accept' | 'wait'
    onHover: null,    // (part, x, y) -> void
    onAccepted: null, // (part) -> void

    /* ---------- 槽位排布 ---------- */
    traySlots: function (n) {
      var slots = [];
      var rows = Math.min(4, Math.ceil(n / 2));
      for (var i = 0; i < n; i++) {
        var side = i % 2;
        var idx = Math.floor(i / 2);
        var col = Math.floor(idx / rows), row = idx % rows;
        var x = side === 0 ? 105 : 975;
        var y = 130 + row * 115 + col * 24;
        slots.push({ x: x, y: y });
      }
      return slots;
    },

    /* ---------- 建立零件 ---------- */
    makePart: function (opts) {
      var o = opts || {};
      var NS = 'http://www.w3.org/2000/svg';
      var el = document.createElementNS(NS, 'g');
      el.setAttribute('class', 'part in-tray');
      var art = document.createElementNS(NS, 'g');
      art.setAttribute('class', 'part-art');
      art.innerHTML = o.art || '';
      el.appendChild(art);
      /* 必须先挂到 DOM 再量包围盒：detached 的 SVG 元素 getBBox() 拿不到真实几何 */
      var tray0 = PH.Scene.layers.Tray;
      if (tray0) tray0.appendChild(el);

      var part = {
        id: o.id || ('p' + this.parts.length),
        name: o.name || '',
        el: el, art: art, ghost: null,
        layer: o.layer || 'over',
        z: o.z || 0,
        dragK: o.dragScale || 1.06,
        snapped: false,
        data: o.data || {},
        k: 1, cx: 0, cy: 0, w: 0, h: 0,
        center: { x: 0, y: 0 },
        home: o.home || { x: 0, y: 0 },
        snapR: o.snapR || 85,
        snapTo: o.snapTo || null
      };
      /* 用渲染后的包围盒作为几何真值（元素已挂载到 DOM） */
      var bb;
      try { bb = art.getBBox(); } catch (e) { bb = { x: 0, y: 0, width: 10, height: 10 }; }
      if (!bb || !bb.width) bb = { x: 0, y: 0, width: 10, height: 10 };
      part.w = bb.width; part.h = bb.height;

      /* 透明命中区：细线条 / 小零件的包围盒里有大片空白，
         幼儿手指按在空白处就抓不动。这里按包围盒铺一层透明矩形，
         保证「看到的那块地方」都能抓住（沿用 vehicle-puzzle 的 .hit 约定）。 */
      var hit = document.createElementNS(NS, 'rect');
      hit.setAttribute('class', 'hit');
      hit.setAttribute('x', bb.x - 8);
      hit.setAttribute('y', bb.y - 8);
      hit.setAttribute('width', Math.max(bb.width + 16, 44));
      hit.setAttribute('height', Math.max(bb.height + 16, 44));
      hit.setAttribute('rx', 12);
      art.insertBefore(hit, art.firstChild);
      part.cx = bb.x + bb.width / 2;
      part.cy = bb.y + bb.height / 2;
      /* anchor='origin'：图形以自身原点为中心绘制时用它，锚点固定在 (0,0)，
         避免不对称形状（如拐弯管道）因包围盒偏移而歪位 */
      if (o.anchor === 'origin') { part.cx = 0; part.cy = 0; }
      part.k = Math.min(1, 170 / (bb.width || 1), 150 / (bb.height || 1));
      part.center = { x: part.home.x, y: part.home.y };

      var self = this;
      el.addEventListener('pointerdown', function (e) { PH.Drag.begin(part, e); });
      this.install();
      this.parts.push(part);
      return part;
    },

    /* pointermove / pointerup 必须挂在 window 上：
       指针一旦移出零件元素，元素级监听就不再触发（setPointerCapture 在某些环境下也会失败），
       导致「按下后拖不动」。 */
    install: function () {
      if (this.installed) return;
      this.installed = true;
      var self = this;
      window.addEventListener('pointermove', function (e) { PH.Drag.move(e); });
      window.addEventListener('pointerup', function (e) { PH.Drag.end(e); });
      window.addEventListener('pointercancel', function (e) { PH.Drag.end(e); });
    },

    /* 幽灵轮廓（虚线占位）：与实物共用同一份 art，天然不会错位 */
    addGhost: function (part, svg, layer) {
      var NS = 'http://www.w3.org/2000/svg';
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'ghost');
      g.innerHTML = svg != null ? svg : part.art.innerHTML;
      var host = PH.Scene.layers[layer || 'GhostOver'];
      if (!host) return null;
      host.appendChild(g);
      part.ghost = g;
      return g;
    },

    /* 给「以原点为中心」的图形加透明命中区（place / free / link 的零件用） */
    addHitBox: function (part, w, h) {
      var NS = 'http://www.w3.org/2000/svg';
      var hit = document.createElementNS(NS, 'rect');
      hit.setAttribute('class', 'hit');
      hit.setAttribute('x', -w / 2); hit.setAttribute('y', -h / 2);
      hit.setAttribute('width', w); hit.setAttribute('height', h);
      hit.setAttribute('rx', 12);
      part.art.insertBefore(hit, part.art.firstChild);
      return hit;
    },

    /* 把零件挂到零件盘（左列 / 右列交替） */
    mount: function (part, index) {
      var tray = PH.Scene.layers.Tray;
      if (!tray) return;
      tray.appendChild(part.el);
      part.el.classList.add('in-tray');
      part.el.style.animationDelay = (index * 0.45) + 's';
      this.setXf(part, part.home.x, part.home.y, part.k);
      requestAnimationFrame(function () { part.el.classList.add('anim'); });
    },

    setXf: function (part, x, y, k) {
      part.art.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + (k == null ? 1 : k) + ') translate(' + (-part.cx) + 'px, ' + (-part.cy) + 'px)';
    },

    reset: function () {
      this.parts = []; this.drag = null;
      this.onHit = null; this.onDrop = null; this.onHover = null; this.onAccepted = null;
      this.onBegin = null;
      this.clearHint();
    },

    /* ---------- 拖拽三段式 ---------- */
    begin: function (part, e) {
      if (this.drag) return;
      /* 机制包可在这里把「已放置」的零件取回（如管道撤回零件盘） */
      if (this.onBegin) this.onBegin(part);
      if (part.snapped) return;
      e.preventDefault();
      PH.AudioSys.init();
      var p = PH.Scene.toLocal(e);
      this.drag = { part: part, dx: part.center.x - p.x, dy: part.center.y - p.y };
      part.el.classList.remove('in-tray', 'anim');
      part.el.classList.add('dragging');
      part.el.parentNode.appendChild(part.el);          // 置顶
      this.setXf(part, part.center.x, part.center.y, part.dragK);
      try { part.el.setPointerCapture(e.pointerId); } catch (err) {}
    },
    move: function (e) {
      var d = this.drag; if (!d) return;
      e.preventDefault();
      var p = PH.Scene.toLocal(e);
      var nx = PH.clamp(p.x + d.dx, -260, 1340);
      var ny = PH.clamp(p.y + d.dy, -120, 720);
      d.part.center = { x: nx, y: ny };
      this.setXf(d.part, nx, ny, d.part.dragK);
      if (d.part.ghost) {
        var near = PH.dist(nx, ny, d.part.cx, d.part.cy) < d.part.snapR * 1.6;
        d.part.ghost.classList.toggle('near', near);
      }
      if (this.onHover) this.onHover(d.part, nx, ny);
    },
    end: function (e) {
      var d = this.drag; if (!d) return;
      this.drag = null;
      var part = d.part;
      if (part.ghost) part.ghost.classList.remove('near');
      part.el.classList.add('anim');
      var target = this.onHit ? this.onHit(part, part.center.x, part.center.y) : null;
      var r = target ? (this.onDrop ? this.onDrop(part, target) : 'wait') : 'wait';
      if (r === 'accept') this.accept(part);
      else this.returnHome(part);
    },

    /* 吸附成功：统一的上扬反馈（无任何负面提示） */
    accept: function (part) {
      part.snapped = true;
      var tx = part.snapTo ? part.snapTo.x : part.cx;
      var ty = part.snapTo ? part.snapTo.y : part.cy;
      part.center = { x: tx, y: ty };
      this.setXf(part, tx, ty, part.placeK || 1);
      if (part.ghost) part.ghost.style.display = 'none';
      part.el.classList.remove('dragging');
      part.el.classList.add('snapped');
      PH.fxAt(tx, ty);
      PH.AudioSys.snap();
      PH.VoiceSys.encourage();
      var self = this;
      setTimeout(function () {
        var host = PH.Scene.layers[part.layer === 'under' ? 'Under' : 'Over'];
        if (host) self.insertByZ(host, part.el, part.z);
        part.el.classList.remove('anim');
        /* 注意：这里不能清空 transform。
           snap 的 art 坐标即最终位置（transform 恰好是恒等变换）；
           place/free/link 的 art 以原点为中心，transform 是它落在画布上的唯一依据。 */
      }, 340);
      if (this.onAccepted) this.onAccepted(part);
      /* 有效操作后重置「空闲自动提示」计时 */
      if (PH.Idle) PH.Idle.reset();
    },

    /* 放错：安静回到零件盘，不给任何负面反馈 */
    returnHome: function (part) {
      part.center = { x: part.home.x, y: part.home.y };
      this.setXf(part, part.home.x, part.home.y, part.k);
      part.el.classList.remove('dragging');
      part.el.classList.add('in-tray');
      var self = this;
      setTimeout(function () {
        var tray = PH.Scene.layers.Tray;
        if (tray) tray.appendChild(part.el);
        part.el.classList.remove('anim');
      }, 360);
    },

    /* 按 z 值插入图层，保证遮挡关系与拼装顺序无关 */
    insertByZ: function (layer, node, z) {
      for (var i = 0; i < layer.children.length; i++) {
        var c = layer.children[i];
        if (c.dataset && c.dataset.z !== undefined && Number(c.dataset.z) > z) { layer.insertBefore(node, c); return; }
      }
      layer.appendChild(node);
    },

    /* 提示：目标位呼吸光圈 + 零件盘虚线圈 + 箭头（柔和、约 2.6 秒） */
    showHint: function (part) {
      var hint = PH.Scene.layers.Hint;
      if (!hint) return;
      hint.innerHTML =
        '<g id="hintG">' +
        '<circle id="hintRing" r="60" class="hint-ring"/>' +
        '<circle id="hintTray" r="60" class="hint-tray"/>' +
        '<g id="hintArrow" class="hint-arrow"><g class="bounce">' +
        '<path d="M 3,3 L 36,36" fill="none" stroke="#8fd98a" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M 48,48 L 20,42 L 42,20 Z"/></g></g></g>';
      var R = Math.max(part.w, part.h) / 2 + 16;
      var ring = PH.$('#hintRing'), tray = PH.$('#hintTray'), arrow = PH.$('#hintArrow');
      if (ring) {
        ring.setAttribute('cx', part.cx); ring.setAttribute('cy', part.cy); ring.setAttribute('r', R);
      }
      if (tray) {
        tray.setAttribute('cx', part.center.x); tray.setAttribute('cy', part.center.y);
        tray.setAttribute('r', Math.max(part.w, part.h) * part.k / 2 + 14);
      }
      if (arrow) {
        arrow.setAttribute('transform', part.cy < 140
          ? 'translate(' + (part.cx - 138) + ' ' + part.cy + ') rotate(-45)'
          : 'translate(' + (part.cx - 78) + ' ' + (part.cy - 78) + ')');
      }
      if (part.ghost) part.ghost.classList.add('hint');
      PH.showHintText(PH.t().hintText, true);
      PH.AudioSys.hint();
      PH.VoiceSys.say('hint_voice');
      clearTimeout(this._hintT);
      var self = this;
      this._hintT = setTimeout(function () {
        var g = PH.$('#hintG');
        if (g) g.style.display = 'none';
        if (part.ghost) part.ghost.classList.remove('hint');
        PH.showHintText(null, false);
      }, 2600);
    },

    /* 清掉当前提示（换关时调用） */
    clearHint: function () {
      clearTimeout(this._hintT);
      var hint = PH.Scene.layers.Hint;
      if (hint) hint.innerHTML = '';
      PH.showHintText(null, false);
    },

    /* 在画布任意位置画一个呼吸光圈（机制包自行组合提示用） */
    showHintAt: function (x, y, r, dur) {
      var hint = PH.Scene.layers.Hint;
      if (!hint) return;
      var old = hint.querySelector('#hintRing');
      if (old) old.remove();
      var NS = 'http://www.w3.org/2000/svg';
      var c = document.createElementNS(NS, 'circle');
      c.setAttribute('id', 'hintRing');
      c.setAttribute('cx', x); c.setAttribute('cy', y);
      c.setAttribute('r', r || 70);
      c.setAttribute('class', 'hint-ring');
      hint.appendChild(c);
      clearTimeout(this._hintT);
      var self = this;
      this._hintT = setTimeout(function () {
        if (c.parentNode) c.remove();
      }, dur || 2600);
    }
  };
})();
