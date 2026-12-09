/* =====================================================================
 * shared/core.js —— 拼拼乐大厅共享内核（页面状态机 · 存储 · 收藏册 · 语言 · 静音）
 * 全局命名空间：window.PH
 * 约定：无构建、无 ES Module、无 fetch（保证 file:// 双击可运行）
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  /* ---------------- 基础工具 ---------------- */
  PH.$ = function (s, r) { return (r || document).querySelector(s); };
  PH.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  PH.el = function (tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  PH.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  PH.dist = function (x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); };

  /* ---------------- 画布与图层 ---------------- */
  PH.VB = { w: 1080, h: 608 };
  PH.LAYERS = ['BaseUnder', 'Under', 'GhostUnder', 'Base', 'GhostOver', 'Over', 'Hint', 'Tray'];

  /* ---------------- 通用文案（双语文案集中管理） ---------------- */
  PH.I18N = {
    zh: {
      hallTitle: '拼拼乐大厅', hallSub: '挑一个玩法开始吧',
      collection: '收藏册', settings: '设置', hint: '提示', reset: '重置',
      mute: '静音', muted: '已静音', back: '返回', homeBtn: '回到大厅',
      progress: function (n, total) { return '完成 ' + n + '/' + total; },
      hintText: '放这里试试',
      rewardTitle: '太棒啦！', sticker: function (n) { return n + '完成啦！'; },
      again: '再玩一次', next: '下一个', done: '已完成',
      colTitle: '我的拼贴册', comingSoon: '敬请期待', levels: '关卡',
      setTitle: '设置', setVoice: '语音鼓励', setSfx: '音效', setAuto: '自动提示', setFacts: '科普小知识',
      ok: '好的', langBtn: 'EN',
      freeDone: '完成作品', pickOne: '选一个吧',
      audioWarnTap: '点一下屏幕，就能听到声音啦',
      audioWarnEnv: '这个窗口加载不到声音文件，用浏览器打开游戏就有声音啦',
      groupCount: function (n) { return n + ' 个关卡'; },
      shadowHint: '哪个是它的影子呢？'
    },
    en: {
      hallTitle: 'Puzzle Hall', hallSub: 'Pick a way to play',
      collection: 'Stickers', settings: 'Settings', hint: 'Hint', reset: 'Reset',
      mute: 'Mute', muted: 'Muted', back: 'Back', homeBtn: 'Back to hall',
      progress: function (n, total) { return n + '/' + total + ' done'; },
      hintText: 'Try it here',
      rewardTitle: 'Amazing!', sticker: function (n) { return n + ' is ready!'; },
      again: 'Play Again', next: 'Next', done: 'Done',
      colTitle: 'My Sticker Book', comingSoon: 'Coming Soon', levels: 'Levels',
      setTitle: 'Settings', setVoice: 'Voice praise', setSfx: 'Sound effects', setAuto: 'Auto hints', setFacts: 'Fun facts',
      ok: 'OK', langBtn: '中',
      freeDone: 'Finish', pickOne: 'Pick one',
      audioWarnTap: 'Tap the screen once to turn on sound',
      audioWarnEnv: "Sound files can't load in this window. Open the game in a browser to hear it.",
      groupCount: function (n) { return n + ' level' + (n > 1 ? 's' : ''); },
      shadowHint: 'Which one is its shadow?'
    }
  };
  PH.t = function () { return PH.I18N[PH.S.lang] || PH.I18N.zh; };

  /* ---------------- 设置与进度（localStorage 持久化） ---------------- */
  var DEFAULTS = { voice: true, sfx: true, autoHint: true, facts: true, muted: false, lang: 'zh' };
  var SK = 'cv-hall-settings', PK = 'cv-hall-progress';
  function readJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || ''); return v || fallback; }
    catch (e) { return fallback; }
  }
  PH.S = Object.assign({}, DEFAULTS, readJSON(SK, {}));
  PH.progress = Object.assign({ cleared: [], stickers: [], works: {} }, readJSON(PK, {}));
  PH.saveS = function () { try { localStorage.setItem(SK, JSON.stringify(PH.S)); } catch (e) {} };
  PH.saveP = function () { try { localStorage.setItem(PK, JSON.stringify(PH.progress)); } catch (e) {} };
  PH.isCleared = function (id) { return PH.progress.cleared.indexOf(id) >= 0; };
  PH.markCleared = function (id) {
    if (PH.isCleared(id)) return;
    PH.progress.cleared.push(id);
    var st = (PH.currentLevel && PH.currentLevel.sticker) || null;
    if (st && PH.progress.stickers.indexOf(st) < 0) PH.progress.stickers.push(st);
    PH.saveP();
  };

  /* ---------------- 关卡 / 分组 / 机制包 注册表 ---------------- */
  PH.Levels = {
    list: [],
    registerAll: function (arr) {
      (arr || []).forEach(function (l) { PH.Levels.list.push(l); });
    },
    get: function (id) {
      for (var i = 0; i < PH.Levels.list.length; i++) if (PH.Levels.list[i].id === id) return PH.Levels.list[i];
      return null;
    },
    byGroup: function (g) {
      return PH.Levels.list.filter(function (l) { return l.group === g; });
    }
  };
  PH.Groups = {
    list: [],
    registerAll: function (arr) { (arr || []).forEach(function (g) { PH.Groups.list.push(g); }); },
    get: function (id) {
      for (var i = 0; i < PH.Groups.list.length; i++) if (PH.Groups.list[i].id === id) return PH.Groups.list[i];
      return null;
    }
  };
  PH.Packs = {
    map: {},
    register: function (id, pack) { PH.Packs.map[id] = pack; },
    get: function (id) { return PH.Packs.map[id] || null; }
  };
  PH.Art = {
    defs: {},
    register: function (id, fn) { PH.Art.defs[id] = fn; },
    get: function (id) { return PH.Art.defs[id] ? PH.Art.defs[id]() : null; }
  };

  /* ---------------- DOM 引用与页面切换 ---------------- */
  var pages = {};
  var current = 'hall';
  PH.currentPage = function () { return current; };
  PH.show = function (name) {
    Object.keys(pages).forEach(function (k) { if (pages[k]) pages[k].classList.toggle('active', k === name); });
    current = name;
  };
  PH.bindPages = function () {
    pages = {
      hall: PH.$('#page-hall'), list: PH.$('#page-list'), build: PH.$('#page-build'),
      reward: PH.$('#page-reward'), collection: PH.$('#page-collection')
    };
  };

  /* ---------------- 场景（SVG 图层栈） ---------------- */
  PH.Scene = {
    scene: null, layers: {},
    init: function () {
      this.scene = PH.$('#scene');
      if (!this.scene) return;
      this.reset();
    },
    reset: function () {
      if (!this.scene) return;
      var defs = '<defs><filter id="fGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter></defs>' +
        '<g id="world">' + PH.LAYERS.map(function (n) { return '<g id="ly' + n + '"></g>'; }).join('') + '</g>';
      this.scene.innerHTML = defs;
      var self = this;
      this.layers = {};
      PH.LAYERS.forEach(function (n) { self.layers[n] = PH.$('#ly' + n); });
    },
    set: function (layer, svg) { if (this.layers[layer]) this.layers[layer].innerHTML = svg || ''; },
    /* 屏幕坐标 → 画布（viewBox）坐标 */
    toLocal: function (e) {
      var pt = this.scene.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var q = pt.matrixTransform(this.scene.getScreenCTM().inverse());
      return { x: q.x, y: q.y };
    }
  };

  /* ---------------- 进度条 / 提示文字 / 特效 ---------------- */
  PH.setProgress = function (n, total) {
    var t = PH.t();
    var tf = PH.$('#progressText'), fl = PH.$('#progressFill');
    if (tf) tf.textContent = t.progress(n, total);
    if (fl) fl.style.width = (total ? (n / total * 100) : 0) + '%';
  };
  PH.showHintText = function (text, on) {
    var el = PH.$('#hintText');
    if (!el) return;
    if (text) el.textContent = text;
    el.classList.toggle('show', !!on);
  };
  PH.fxAt = function (cx, cy) {
    var fx = PH.$('#fx');
    if (!fx) return;
    var L = cx / PH.VB.w * 100, T = cy / PH.VB.h * 100;
    var ring = PH.el('span', 'fx-ring');
    ring.style.left = L + '%'; ring.style.top = T + '%';
    fx.appendChild(ring);
    for (var i = 0; i < 6; i++) {
      var s = PH.el('span', (i === 2 || i === 5) ? 'fx-heart' : 'fx-star');
      if (s.className === 'fx-star') s.innerHTML = PH.ICONS.star;
      var a = Math.PI * 2 * i / 6 + Math.random() * 0.5;
      var r = 60 + Math.random() * 50;
      s.style.left = L + '%'; s.style.top = T + '%';
      s.style.setProperty('--tx', (Math.cos(a) * r) + 'px');
      s.style.setProperty('--ty', (Math.sin(a) * r - 30) + 'px');
      fx.appendChild(s);
      (function (n) { setTimeout(function () { n.remove(); }, 1100); })(s);
    }
    setTimeout(function () { ring.remove(); }, 800);
  };

  PH.ICONS = {
    star: '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z" fill="currentColor"/></svg>',
    speakerOn: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 9q3 3 0 6M19 6.5q5 5.5 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    speakerOff: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    speaker: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 9q3 3 0 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 3v18M12 8h4M12 12h4"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 1 2.4 5.7"/><path d="M4 19v-5h5"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13"/><path d="M13 6l6 6-6 6"/></svg>'
  };

  /* ---------------- 统一卡片网格 ----------------
   * 大厅 / 玩法内部关卡列表 / 收藏册 三处共用：
   *   1) 同一套「均衡矩阵」列数算法（让网格接近正方形，行列均衡且一屏放得下）
   *   2) 同一套卡片 DOM 结构（预览图 / 名称 / 副信息）
   *   3) 同一套触摸反馈（按下缩放 + 音效）
   *
   * 均衡公式：cols ≈ √(n × 盒宽 / 盒高)
   *   9 个分组 → 5列2行；7 个关卡 → 5列2行 → 两者卡片尺寸完全相同（12.9u）
   */
  var CARD_GAP = 2.2, CARD_MAX = 25, CARD_MIN = 7.5, CARD_BOX_H = 28, CARD_BOX_W = 92;

  /* 列数：让网格接近正方形（填满可用空间且行列均衡）
   * 竖屏时舞台仍是 16:9（宽度受限、高度有富余），同一公式天然适用，
   * 无需为竖屏另设规则。 */
  function gridCols(n, boxW, boxH) {
    if (n <= 1) return 1;
    var cols = Math.max(1, Math.round(Math.sqrt(n * boxW / boxH)));
    return Math.min(cols, n);
  }

  /* 把网格摆进盒子：返回 {cols, card, rows, needScroll} */
  function gridMetrics(n, boxW, boxH) {
    var cols = gridCols(n, boxW, boxH);
    var rows = Math.ceil(n / cols);
    var byW = (boxW - (cols - 1) * CARD_GAP) / cols;
    var byH = (boxH - (rows - 1) * CARD_GAP) / rows;
    var card = Math.max(CARD_MIN, Math.min(CARD_MAX, byW, byH));
    var visibleRows = Math.max(1, Math.floor((boxH + CARD_GAP) / (card + CARD_GAP) + .001));
    return {
      cols: cols, card: card, rows: rows,
      needScroll: visibleRows < rows,
      maxH: Math.min(boxH, visibleRows * card + (visibleRows - 1) * CARD_GAP)
    };
  }

  /* 统一的卡片渲染：opts = {art, name, sub, badge, done, theme, onClick} */
  PH.makeCard = function (opts) {
    var c = PH.el('div', 'vcard t-' + (opts.theme || 'blue'));
    if (opts.done) c.classList.add('done');
    c.innerHTML =
      '<span class="badge">' + PH.ICONS.star + '</span>' +
      '<div class="art">' + (opts.art || '') + '</div>' +
      '<div class="name">' + opts.name + '</div>' +
      (opts.sub ? '<div class="count">' + opts.sub + '</div>' : '');
    /* 触摸反馈：pad 上没有 hover，必须按下就有反应 */
    c.addEventListener('pointerdown', function () {
      c.classList.add('pressing');
      PH.AudioSys.init();
    });
    c.addEventListener('pointerup', function () { c.classList.remove('pressing'); });
    c.addEventListener('pointercancel', function () { c.classList.remove('pressing'); });
    c.addEventListener('pointerleave', function () { c.classList.remove('pressing'); });
    c.addEventListener('click', function () {
      if (PH.AudioSys) { PH.AudioSys.init(); PH.AudioSys.click(); }
      if (opts.onClick) opts.onClick();
    });
    return c;
  };

  /* 统一的网格容器设置：把 cols / 卡片尺寸写进 CSS 变量 */
  PH.setupGrid = function (box, n, boxW, boxH) {
    if (!box) return null;
    var m = gridMetrics(n, boxW, boxH);
    box.style.setProperty('--card', 'calc(var(--u) * ' + m.card.toFixed(2) + ')');
    box.style.gridTemplateColumns = 'repeat(' + m.cols + ', var(--card))';
    box.style.maxHeight = 'calc(var(--u) * ' + m.maxH.toFixed(2) + ')';
    return m;
  };

  function updateCardsMore() {
    var box = PH.$('#cards'), el = PH.$('#cardsMore');
    if (!box || !el) return;
    var more = box.scrollHeight > box.clientHeight + 2 && box.scrollTop + box.clientHeight < box.scrollHeight - 2;
    el.classList.toggle('show', more);
    el.textContent = PH.S.lang === 'en' ? 'Swipe to see more ↓' : '还有更多，滑一滑 ↓';
  }
  PH.updateCardsMore = updateCardsMore;

  PH.renderHall = function () {
    var box = PH.$('#cards');
    if (!box) return;
    var groups = PH.Groups.list;
    box.innerHTML = '';
    PH.setupGrid(box, groups.length, CARD_BOX_W, CARD_BOX_H);
    groups.forEach(function (g) {
      var lv = PH.Levels.byGroup(g.id);
      var preview = PH.Packs.get(g.pack) && PH.Packs.get(g.pack).groupPreview
        ? PH.Packs.get(g.pack).groupPreview(g) : '';
      var c = PH.makeCard({
        art: preview,
        name: g.title[PH.S.lang === 'en' ? 'en' : 'zh'],
        sub: PH.t().groupCount(lv.length),
        done: lv.length > 0 && PH.isCleared(lv[0].id),
        theme: g.theme || 'blue',
        onClick: function () { PH.openGroup(g.id); }
      });
      box.appendChild(c);
    });
    PH.decorate();
    updateCardsMore();
  };

  PH.decorate = function () {
    var stage = PH.$('#stage');
    if (!stage) return;
    PH.$$('.hall .deco').forEach(function (n) { n.remove(); });
    [[8, 14], [90, 12], [93, 78], [5, 80]].forEach(function (p, i) {
      var s = PH.el('span', 'deco');
      s.style.left = p[0] + '%'; s.style.top = p[1] + '%';
      s.style.animationDelay = (i * 0.5) + 's';
      s.innerHTML = PH.ICONS.star;
      s.style.color = ['#ffd54a', '#ff9ea9', '#9fd8f5', '#b7e4a8'][i % 4];
      var host = PH.$('#page-hall');
      if (host) host.appendChild(s);
    });
  };

  /* ---------------- 关卡列表页 ---------------- */
  PH.openGroup = function (gid) {
    var g = PH.Groups.get(gid);
    if (!g) return;
    PH.currentGroup = g;
    var t = PH.t();
    var title = PH.$('#listTitle');
    if (title) title.textContent = g.title[PH.S.lang === 'en' ? 'en' : 'zh'];
    var sub = PH.$('#listSub');
    if (sub) sub.textContent = t.hallSub;
    var box = PH.$('#listCards');
    if (box) {
      box.innerHTML = '';
      var list = PH.Levels.byGroup(gid);
      /* 与大厅用同一套均衡网格算法 → 卡片尺寸完全一致 */
      PH.setupGrid(box, list.length, CARD_BOX_W, CARD_BOX_H);
      list.forEach(function (lv) {
        var pv = PH.Packs.get(lv.pack) && PH.Packs.get(lv.pack).levelPreview
          ? PH.Packs.get(lv.pack).levelPreview(lv) : '';
        var c = PH.makeCard({
          art: pv,
          name: lv.title[PH.S.lang === 'en' ? 'en' : 'zh'],
          sub: '',                          /* 关卡列表不显示数量：进到这里数量已无意义 */
          done: PH.isCleared(lv.id),
          theme: g.theme || 'blue',
          onClick: function () { PH.playLevel(lv); }
        });
        box.appendChild(c);
      });
    }
    PH.show('list');
    updateCardsMore();
  };

  /* ---------------- 空闲自动提示（受设置里的 autoHint 开关控制） ----------------
   * 移植自 vehicle-puzzle 的 resetIdle：孩子 15 秒没有有效操作就自动给一次提示。
   * 重置时机：进入关卡 / 拖放成功 / 手动点提示；通关后清除。 */
  PH.Idle = {
    timer: null, DELAY: 15000,
    reset: function () {
      this.clear();
      if (!PH.S.autoHint || PH.won) return;
      var self = this;
      this.timer = setTimeout(function () { PH.Idle.fire(); }, this.DELAY);
    },
    clear: function () {
      clearTimeout(this.timer);
      this.timer = null;
    },
    fire: function () {
      if (PH.Drag.drag) { this.reset(); return; }    // 正在拖拽就稍后再试
      if (!PH.won && PH.currentPack && PH.currentPack.hint) {
        PH.currentPack.hint();
        this.reset();
      }
    }
  };

  /* ---------------- 关卡播放 ---------------- */
  PH.currentLevel = null;
  PH.currentPack = null;
  PH.playLevel = function (lv) {
    var pack = PH.Packs.get(lv.pack);
    if (!pack) { console.warn('[puzzle-hall] 未知机制包：' + lv.pack); return; }
    if (PH.currentPack && PH.currentPack.destroy) PH.currentPack.destroy();
    PH.currentLevel = lv;
    PH.currentPack = pack;
    PH.won = false;
    PH.Drag.reset();          // 清掉上一关的零件与判定钩子
    /* 复位上一关可能留下的 UI 状态 */
    var fd = PH.$('#btnFreeDone');
    if (fd) { fd.style.display = 'none'; fd.classList.remove('pulse'); }
    var po = PH.$('#packOpts');
    if (po) po.style.display = 'none';
    PH.Scene.reset();
    var fx = PH.$('#fx'); if (fx) fx.innerHTML = '';
    var title = PH.$('#buildTitle');
    if (title) title.textContent = lv.title[PH.S.lang === 'en' ? 'en' : 'zh'];
    pack.create(PH.context(lv));
    PH.show('build');
    PH.Idle.reset();          // 进入关卡后开始计空闲
    PH.AudioSys.init();
    /* 预载本关语音，避免首次播放时 readyState=0 造成的延迟 */
    if (lv.voice && lv.voice.intro) PH.AudioSys.load(PH.voiceBase(PH.langFile('intro_' + PH.voiceId(lv.id))));
    if (lv.voice && lv.voice.name) PH.AudioSys.load(PH.voiceBase(PH.langFile('name_' + PH.voiceId(lv.id))));
    PH.VoiceSys.sayIntro(lv);
  };
  PH.context = function (lv) {
    return {
      level: lv,
      scene: PH.Scene,
      setProgress: PH.setProgress,
      showHintText: PH.showHintText,
      fxAt: PH.fxAt,
      onWin: PH.onWin,
      onDropFx: PH.fxAt,
      sfx: {
        click: function () { PH.AudioSys.click(); },
        snap: function () { PH.AudioSys.snap(); },
        hint: function () { PH.AudioSys.hint(); },
        win: function () { PH.AudioSys.win(); }
      },
      voice: {
        encourage: function () { PH.VoiceSys.encourage(); },
        hint: function () { PH.VoiceSys.say('hint_voice'); }
      },
      speak: function (f) { PH.VoiceSys.say(f); },
      onReset: function () { PH.playLevel(lv); }
    };
  };

  /* ---------------- 通关 ---------------- */
  PH.onWin = function () {
    if (PH.won) return;
    PH.won = true;
    PH.Idle.clear();          // 通关后不再自动提示
    var lv = PH.currentLevel;
    PH.markCleared(lv.id);
    PH.AudioSys.win();
    PH.VoiceSys.sayWin(lv);
    var box = PH.$('#rewardFx');
    if (box) {
      box.innerHTML = '';
      for (var i = 0; i < 26; i++) {
        var s = PH.el('span', 'cf ' + ['ribbon', 'star', 'heart'][i % 3]);
        s.style.left = (6 + Math.random() * 88) + '%';
        s.style.top = (8 + Math.random() * 70) + '%';
        s.style.setProperty('--d', (4 + Math.random() * 3).toFixed(2) + 's');
        s.style.setProperty('--delay', (Math.random() * 2).toFixed(2) + 's');
        s.style.setProperty('--r', Math.floor(Math.random() * 360) + 'deg');
        s.style.setProperty('--tx', (Math.random() * 50 - 25).toFixed(0) + 'px');
        box.appendChild(s);
      }
    }
    var st = PH.$('#rewardText');
    if (st) st.innerHTML = PH.ICONS.star + '<span>' + PH.t().sticker(lv.title[PH.S.lang === 'en' ? 'en' : 'zh']) + '</span>';
    var holder = PH.$('#rewardArt');
    if (holder) {
      var pack = PH.Packs.get(lv.pack);
      holder.innerHTML = pack && pack.winPreview ? pack.winPreview(lv) : '';
      holder.className = 'vehicle ' + (lv.anim || 'hop');
    }
    setTimeout(function () { PH.show('reward'); }, 700);
  };

  /* ---------------- 收藏页 ----------------
   * 与大厅/关卡列表共用同一套「均衡网格」列数算法，
   * 但保留贴纸册自己的视觉语义（已通关显示作品与名称，未通关显示剪影占位）。 */
  PH.renderCollection = function () {
    var g = PH.$('#grid');
    if (!g) return;
    g.innerHTML = '';
    var slots = [];
    PH.Levels.list.forEach(function (lv) {
      var group = PH.Groups.get(lv.group) || { theme: 'blue' };
      var pack = PH.Packs.get(lv.pack);
      var d = PH.el('div', 'slot ' + (PH.isCleared(lv.id) ? 'open' : 'locked') + ' ' + (group.theme || 'blue'));
      if (PH.isCleared(lv.id)) {
        d.innerHTML = (pack && pack.slotPreview ? pack.slotPreview(lv) : '') +
          '<div class="name">' + lv.title[PH.S.lang === 'en' ? 'en' : 'zh'] + '</div>';
      } else {
        d.innerHTML = (pack && pack.slotSilhouette ? pack.slotSilhouette(lv) : '');
      }
      slots.push(d);
      g.appendChild(d);
    });
    /* 与大厅/关卡列表同一套列数算法（均衡矩阵） */
    var n = PH.Levels.list.length;
    var cols = gridCols(n, CARD_BOX_W, CARD_BOX_H);
    g.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    var total = Math.max(6, Math.ceil(n / cols) * cols);
    for (var i = n; i < total; i++) {
      var e = PH.el('div', 'slot locked');
      e.innerHTML = '<div class="empty">' + PH.ICONS.star + '<span>' + PH.t().comingSoon + '</span></div>';
      g.appendChild(e);
    }
  };

  /* ---------------- 静音 / 设置 / 语言 ---------------- */
  PH.renderMute = function () {
    ['muteHall', 'muteBuild', 'muteCollection', 'muteList'].forEach(function (id) {
      var b = PH.$('#' + id);
      if (!b) return;
      b.classList.add('txt');
      b.textContent = PH.S.muted ? PH.t().muted : PH.t().mute;
      b.classList.toggle('en', PH.S.lang === 'en');
    });
    if (PH.S.muted && PH.VoiceSys) PH.VoiceSys.stop();
  };
  PH.renderSettings = function () {
    PH.$$('#settingsModal input[data-set]').forEach(function (inp) { inp.checked = !!PH.S[inp.dataset.set]; });
  };
  PH.applyLang = function () {
    var L = PH.t(), en = PH.S.lang === 'en';
    document.documentElement.lang = en ? 'en' : 'zh-CN';
    document.title = L.hallTitle;
    var map = {
      '#hallTitle': 'hallTitle', '#hallSub': 'hallSub', '#rewardTitle': 'rewardTitle',
      '#colTitle': 'colTitle', '#setTitle': 'setTitle', '#setVoice': 'setVoice', '#setSfx': 'setSfx',
      '#setAuto': 'setAuto', '#setFacts': 'setFacts', '#btnCloseSettings': 'ok',
      '#btnCollection': 'collection', '#btnSettings': 'settings', '#btnHint': 'hint',
      '#btnReset': 'reset', '#btnBackList': 'back', '#btnBack': 'back', '#btnAgain': 'again',
      '#btnNext': 'next', '#btnHome2': 'homeBtn', '#btnHomeHall': 'homeBtn', '#btnFreeDone': 'freeDone'
    };
    Object.keys(map).forEach(function (sel) {
      var n = PH.$(sel);
      if (n) n.textContent = L[map[sel]];
    });
    var ic = {
      '#btnCollection': PH.ICONS.book, '#btnSettings': PH.ICONS.gear, '#btnHint': PH.ICONS.speaker,
      '#btnReset': PH.ICONS.reset, '#btnBackList': PH.ICONS.home, '#btnBack': PH.ICONS.home,
      '#btnAgain': PH.ICONS.reset, '#btnNext': PH.ICONS.next, '#btnHome2': PH.ICONS.home,
      '#btnHomeHall': PH.ICONS.home
    };
    Object.keys(ic).forEach(function (sel) {
      var n = PH.$(sel);
      if (n) n.innerHTML = ic[sel] + '<span>' + L[map[sel]] + '</span>';
    });
    PH.$$('[data-lang-btn]').forEach(function (n) {
      n.textContent = L.langBtn;
      n.classList.toggle('en', !en);
    });
    PH.showHintText(L.hintText, false);
    if (current === 'hall') PH.renderHall();
    if (current === 'list' && PH.currentGroup) PH.openGroup(PH.currentGroup.id);
    if (current === 'collection') PH.renderCollection();
    if (PH.currentLevel) {
      var bt = PH.$('#buildTitle');
      if (bt) bt.textContent = PH.currentLevel.title[en ? 'en' : 'zh'];
      if (PH.currentPack && PH.currentPack.relabel) PH.currentPack.relabel();
    }
    PH.renderMute();
  };
  PH.toggleLang = function () {
    PH.S.lang = PH.S.lang === 'en' ? 'zh' : 'en';
    PH.saveS();
    if (PH.VoiceSys) PH.VoiceSys.stop();
    PH.applyLang();
  };

  /* ---------------- 事件绑定（由页面调用） ---------------- */
  PH.bindShell = function () {
    PH.bindPages();
    PH.Scene.init();
    var click = function (fn) { return function (e) { PH.AudioSys.init(); PH.AudioSys.click(); fn(e); }; };

    PH.$$('[data-lang-btn]').forEach(function (n) { n.addEventListener('click', click(PH.toggleLang)); });
    ['muteHall', 'muteBuild', 'muteCollection', 'muteList'].forEach(function (id) {
      var n = PH.$('#' + id);
      if (n) n.addEventListener('click', click(function () { PH.S.muted = !PH.S.muted; PH.saveS(); PH.renderMute(); }));
    });
    var sc = PH.$('#btnSettings');
    if (sc) sc.addEventListener('click', click(function () { PH.renderSettings(); PH.$('#settingsModal').classList.add('show'); }));
    var cs = PH.$('#btnCloseSettings');
    if (cs) cs.addEventListener('click', click(function () { PH.$('#settingsModal').classList.remove('show'); }));
    var sm = PH.$('#settingsModal');
    if (sm) sm.addEventListener('click', function (e) { if (e.target === e.currentTarget) sm.classList.remove('show'); });
    PH.$$('#settingsModal input[data-set]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        PH.S[inp.dataset.set] = inp.checked; PH.saveS(); PH.AudioSys.init(); PH.AudioSys.click();
        if (inp.dataset.set === 'autoHint') PH.Idle.reset();
      });
    });
    var bc = PH.$('#btnCollection');
    if (bc) bc.addEventListener('click', click(function () { PH.renderCollection(); PH.show('collection'); }));
    var bk = PH.$('#btnBack');
    if (bk) bk.addEventListener('click', click(function () { PH.renderHall(); PH.show('hall'); }));
    var bl = PH.$('#btnBackList');
    if (bl) bl.addEventListener('click', click(function () { PH.renderHall(); PH.show('hall'); }));
    var bh = PH.$('#btnHomeHall');
    if (bh) bh.addEventListener('click', click(function () { PH.renderHall(); PH.show('hall'); }));
    var bh2 = PH.$('#btnHome2');
    if (bh2) bh2.addEventListener('click', click(function () { PH.renderHall(); PH.show('hall'); }));
    var ba = PH.$('#btnAgain');
    if (ba) ba.addEventListener('click', click(function () { if (PH.currentLevel) PH.playLevel(PH.currentLevel); }));
    var bn = PH.$('#btnNext');
    if (bn) bn.addEventListener('click', click(function () {
      var lv = PH.currentLevel; if (!lv) return;
      var list = PH.Levels.byGroup(lv.group);
      var i = list.findIndex(function (x) { return x.id === lv.id; });
      var nx = list[(i + 1) % list.length];
      if (nx) PH.playLevel(nx);
    }));
    var bhint = PH.$('#btnHint');
    if (bhint) bhint.addEventListener('click', click(function () {
      if (PH.currentPack && PH.currentPack.hint) PH.currentPack.hint();
      PH.Idle.reset();        // 手动提示后重新计空闲
    }));
    var br = PH.$('#btnReset');
    if (br) br.addEventListener('click', click(function () { if (PH.currentLevel) PH.playLevel(PH.currentLevel); }));
    var bf = PH.$('#btnFreeDone');
    if (bf) bf.addEventListener('click', click(function () {
      /* 自由创作：先存档作品，再通关（作品会出现在收藏册里） */
      if (PH.currentPack && PH.currentPack.saveWork) PH.currentPack.saveWork();
      if (PH.currentPack && PH.currentPack.onFinish) PH.currentPack.onFinish();
      PH.onWin();
    }));
    var aw = PH.$('#audioWarn');
    if (aw) aw.addEventListener('click', function () { PH.AudioSys.dismissWarn(); });
    var cards = PH.$('#cards');
    if (cards) cards.addEventListener('scroll', updateCardsMore, { passive: true });
    var lc = PH.$('#listCards');
    if (lc) lc.addEventListener('scroll', updateCardsMore, { passive: true });
  };

  /* ---------------- 初始化 ---------------- */
  PH.init = function () {
    PH.bindShell();
    PH.applyLang();
    PH.renderHall();
    PH.renderMute();
    if (PH.AudioSys) PH.AudioSys.init();
    var h = (location.hash || '').replace('#', '');
    if (h) {
      var lv = PH.Levels.get(h);
      if (lv) { PH.playLevel(lv); return; }
      var g = PH.Groups.get(h);
      if (g) { PH.openGroup(h); return; }
      if (h === 'collection') { PH.renderCollection(); PH.show('collection'); }
    }
  };
})();
