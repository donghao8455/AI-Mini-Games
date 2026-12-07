/* =====================================================================
 * shared/audio.js —— 共享音频与语音管线
 * 移植自 games/vehicle-puzzle/index.html 的 AudioSys / VoiceSys，
 * 改动：
 *   1. 音频目录改为可配置（<body data-audio-base="...">），不再写死 'audio/'
 *   2. 语音按「文件名」寻址，不再依赖手写的 AUD 映射表；
 *      文件名约定：<base>[_en].mp3，语言后缀由当前语言决定
 *   3. 新增顺序播放（通关语 → 名称词条），支撑「通用语复用 + 名称按需生成」
 * 保留：优先级（level 2 关卡级 / level 1 互动级）、seq 序列令牌、
 *       onended 单属性赋值、预热、NotAllowedError 可见提示
 * ===================================================================== */
(function () {
  'use strict';
  var PH = window.PH = window.PH || {};

  /* 公共音频（放在 shared/audio/，全部玩法共用） */
  var PUBLIC_SFX = { click: 'sound_click.mp3', snap: 'sound_attach.mp3', hint: 'sound_hint.mp3', win: 'sound_complete.mp3' };
  /* 鼓励语：只存基本名，语言后缀由 PH.langFile 统一追加 */
  var ENCOURAGE = ['encourage_01', 'encourage_02', 'encourage_03', 'encourage_04', 'encourage_05', 'encourage_06'];

  function base() {
    var b = document.body && document.body.getAttribute('data-audio-base');
    return b || 'shared/audio/';
  }
  /* 语言后缀：中文 xxx.mp3，英文 xxx_en.mp3（音效无语言，不加后缀） */
  PH.langFile = function (name) {
    if (!name) return '';
    if (/\.mp3$/i.test(name)) name = name.replace(/\.mp3$/i, '');
    return name + (PH.S.lang === 'en' ? '_en' : '') + '.mp3';
  };
  PH.voiceBase = function (name) {
    var b = document.body && document.body.getAttribute('data-voice-base');
    return (b || base()) + name;
  };
  PH.audioBase = function (name) { return base() + name; };
  /* 关卡 id → 语音文件基本名（统一用下划线，避免文件名里出现连字符） */
  PH.voiceId = function (id) { return String(id || '').replace(/-/g, '_'); };

  /* ---------------- 音效 ---------------- */
  PH.AudioSys = {
    cache: {}, failed: {}, warned: false, warmed: false,
    /* path 是「相对页面」的完整路径，例如 'shared/audio/sound_click.mp3' */
    load: function (path) {
      if (!path) return null;
      if (!this.cache[path]) {
        var a;
        try { a = new Audio(path); } catch (e) { return null; }
        a.preload = 'auto';
        var self = this;
        a.addEventListener('error', function () { PH.AudioSys.fail(path); }, { once: true });
        this.cache[path] = a;
        a.load();
      }
      return this.cache[path];
    },
    play: function (path, vol) {
      if (!PH.S.sfx || PH.S.muted) return;
      var a = this.load(path);
      if (!a) return;
      a.volume = vol == null ? 0.6 : vol;
      try { if (a.readyState > 0) a.currentTime = 0; } catch (e) {}
      try {
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function (e) { PH.AudioSys.report(path, e); });
      } catch (e) { PH.AudioSys.report(path, e); }
    },
    click: function () { this.play(base() + PUBLIC_SFX.click, 0.35); },
    snap: function () { this.play(base() + PUBLIC_SFX.snap, 0.6); },
    hint: function () { this.play(base() + PUBLIC_SFX.hint, 0.45); },
    win: function () { this.play(base() + PUBLIC_SFX.win, 0.65); },
    /* 预热：先把公共音效与鼓励语加载好，避免首次播放 readyState=0 的延迟与竞态 */
    init: function () {
      if (this.warmed) return;
      this.warmed = true;
      Object.keys(PUBLIC_SFX).forEach(function (k) { PH.AudioSys.load(base() + PUBLIC_SFX[k]); });
      ENCOURAGE.forEach(function (f) {
        PH.AudioSys.load(base() + f + '.mp3');
        PH.AudioSys.load(base() + f + '_en.mp3');
      });
      this.load(base() + PH.langFile('hint_voice'));
      this.load(base() + PH.langFile('pass_generic'));
    },
    fail: function (path) {
      var a = this.cache[path];
      this.failed[path] = (a && a.error && a.error.code) || 'load';
      console.warn('[拼拼乐·音频] 加载失败 ' + path + '  errorCode=' + this.failed[path]);
      var tried = Object.keys(this.cache);
      if (tried.length && tried.every(function (f) { return PH.AudioSys.failed[f]; })) this.warnEnv();
    },
    report: function (file, e) {
      var name = e && e.name;
      console.warn('[拼拼乐·音频] 播放被拒绝 ' + file + '：' + name);
      if (name === 'NotAllowedError' && !this.warned) {
        var el = document.getElementById('audioWarn');
        if (el && !el.classList.contains('show')) {
          el.textContent = PH.t().audioWarnTap;
          el.classList.add('show');
        }
      }
    },
    warnEnv: function () {
      if (this.warned) return;
      this.warned = true;
      var el = document.getElementById('audioWarn');
      if (el) { el.textContent = PH.t().audioWarnEnv; el.classList.add('show'); }
      console.warn('[拼拼乐·音频] 当前环境取不到音频目录（页面地址 ' + location.href + '）。若页面被预览面板以 srcDoc 渲染，相对路径会失效；请改用浏览器直接打开，或通过 http 地址访问。');
    },
    dismissWarn: function () { var el = document.getElementById('audioWarn'); if (el) el.classList.remove('show'); }
  };

  /* ---------------- 语音调度 ----------------
   * level 2 = 关卡级（入场 / 通关 / 科普）：可打断互动级
   * level 1 = 互动级（吸附鼓励）：绝不打断关卡级，互动级之间也互不打断（不积压）
   * seq     = 播放序列令牌，stop() 或开启新序列时自增，令所有过期的 ended 回调失效
   */
  PH.VoiceSys = {
    lastKey: -1, cur: null, level: 0, seq: 0,
    /* 公共语音放在 shared/audio/（全部玩法共用）；关卡语音放在各游戏自己的 audio/ */
    isPublicVoice: function (base) {
      return /^encourage_\d+$/.test(base) ||
             base === 'hint_voice' ||
             base === 'pass_generic';
    },
    /* 说一句话：file 为「不含扩展名」的基本名，语言后缀由 PH.langFile 统一追加 */
    say: function (file, queue, level) {
      if (!PH.S.voice || PH.S.muted || !file) return;
      var baseName = file.replace(/\.mp3$/i, '');
      var name = PH.langFile(baseName);
      var path = this.isPublicVoice(baseName) ? base() + name : PH.voiceBase(name);
      var a = PH.AudioSys.load(path);
      if (!a) return;
      var pri = level == null ? 2 : level;
      if (queue && this.cur && !this.cur.paused && this.level >= 2) {
        var mySeq = this.seq;
        this.cur.onended = function () {
          if (mySeq !== PH.VoiceSys.seq || !PH.S.voice || PH.S.muted) return;
          PH.VoiceSys._start(a, pri);
        };
        return;
      }
      if (this.cur && !this.cur.paused) {
        if (pri < this.level) return;
        if (pri === 1 && this.level === 1) return;
      }
      this.seq++;
      this._start(a, pri);
    },
    /* 顺序播放一串话：files = ['pass_generic', 'name_xxx'] */
    saySeq: function (files, level) {
      var self = this, list = (files || []).filter(Boolean);
      if (!list.length) return;
      var pri = level == null ? 2 : level;
      var go = function (i) {
        if (i >= list.length) return;
        self.say(list[i], false, pri);
        if (i + 1 < list.length) {
          var mySeq = self.seq;
          var cur = self.cur;
          if (cur) {
            cur.onended = function () {
              if (mySeq !== PH.VoiceSys.seq) return;
              go(i + 1);
            };
          } else {
            setTimeout(function () { go(i + 1); }, 400);
          }
        }
      };
      go(0);
    },
    _start: function (a, pri) {
      this._stopCur();
      var mySeq = this.seq;
      var file = a.src.split('/').pop();
      try { if (a.readyState > 0) a.currentTime = 0; } catch (e) {}
      a.volume = 1;
      a.onended = function () {
        if (mySeq !== PH.VoiceSys.seq) return;
        a.onended = null;
        if (PH.VoiceSys.cur === a) { PH.VoiceSys.cur = null; PH.VoiceSys.level = 0; }
      };
      try {
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function (e) { PH.AudioSys.report(file, e); });
      } catch (e) { PH.AudioSys.report(file, e); }
      this.cur = a;
      this.level = pri;
    },
    _stopCur: function () {
      var c = this.cur;
      if (c) { try { c.onended = null; c.pause(); c.currentTime = 0; } catch (e) {} }
      this.cur = null; this.level = 0;
    },
    stop: function () { this.seq++; this._stopCur(); },
    /* 互动级：随机鼓励语，不打断关卡级 */
    encourage: function () {
      if (!PH.S.voice || PH.S.muted) return;
      var i = Math.floor(Math.random() * ENCOURAGE.length);
      if (ENCOURAGE.length > 1 && i === this.lastKey) i = (i + 1) % ENCOURAGE.length;
      this.lastKey = i;
      this.say(ENCOURAGE[i] + '.mp3', false, 1);
    },
    /* 入场科普：intro_<levelId>，缺失时静默；
       受设置里的「科普小知识」开关（PH.S.facts）控制 */
    sayIntro: function (lv) {
      if (!PH.S.facts) return;
      if (!lv || !lv.voice || !lv.voice.intro) return;
      this.say('intro_' + PH.voiceId(lv.id), false, 2);
    },
    /* 通关：通用通关语 + 名称词条（A+B 方案） */
    sayWin: function (lv) {
      if (!lv) return;
      if (lv.voice === false) return;
      var seq = ['pass_generic'];
      if (lv.voice && lv.voice.name) seq.push('name_' + PH.voiceId(lv.id));
      this.saySeq(seq, 2);
    }
  };
})();
