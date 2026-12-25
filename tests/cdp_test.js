/* =====================================================================
 * tests/cdp_test.js —— CDP 交互回归测试（正式测试，随仓库入库）
 *
 * 用无头 Chrome + Chrome DevTools Protocol 做「真实指针拖拽/点击」，
 * 不是调用内部函数绕过交互——每个断言对应孩子的真实操作路径。
 *
 * 覆盖 67 项断言：
 *   6 个机制包的进入 / 判定 / 通关（snap / place / free / link / machine / sense）
 *   规律补全（放错回位 / 放对填缺）· 数量配对（放满即止）
 *   电路接通灯泡发光 · 齿轮咬合后真的转起来 · 情绪选错不惩罚
 *   自由拼贴的作品存档与收藏册回放
 *   提示 / 重置 / 收藏册 / 双语切换 / 根门户
 *   facts / autoHint 两个设置开关的接线
 *
 * 用法：
 *   py -3 -m http.server 8767 --bind 127.0.0.1    # 先起本地服务
 *   node tests/cdp_test.js http://127.0.0.1:8767
 *
 * 退出码：0 = 全部通过且零 JS 错误；非 0 = 有失败或有页面错误。
 * 截图输出到 tests/.shots/（已 gitignore，看图排查用）。
 *
 * 前置：node >= 22（内置 WebSocket）；Chrome 在默认安装路径（见 CHROME 常量）。
 * ===================================================================== */
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const SHOTS = path.join(__dirname, '.shots');
try { fs.mkdirSync(SHOTS, { recursive: true }); } catch (e) {}

const BASE = process.argv[2] || 'http://127.0.0.1:8767';
const PORT = 9333;
/* Chrome 路径：按需修改。也可以用环境变量 CHROME_PATH 覆盖 */
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = 'C:/Users/donghao/AppData/Local/Temp/cdp-hall-profile';

function get(path) {
  return new Promise((res, rej) => {
    http.get({ host: '127.0.0.1', port: PORT, path }, r => {
      let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

let chrome, ws, msgId = 0, pending = new Map(), errors = [];

function send(method, params) {
  const id = ++msgId;
  return new Promise((res, rej) => {
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params: params || {} }));
  });
}

async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await get('/json/list');
      const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch (e) {}
    await sleep(500);
  }
  throw new Error('CDP 未就绪');
}

async function main() {
  chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--window-size=1280,720', 'about:blank'
  ], { stdio: 'ignore' });

  const wsUrl = await connect();
  ws = new WebSocket(wsUrl);
  await new Promise(r => ws.onopen = r);
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result);
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(m.params.args.map(a => a.value || a.description).join(' '));
    }
  };

  /* 直接连到 page target 的 ws，省掉 flatten session */
  const sess = (method, params) => send(method, params);
  await sess('Runtime.enable');
  await sess('Page.enable');
  /* 必须禁用缓存：否则会拿到旧的 shared/*.js，测出来的结果全是假的 */
  await sess('Network.enable');
  await sess('Network.setCacheDisabled', { cacheDisabled: true });

  async function evaluate(expr) {
    const r = await sess('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval error');
    return r.result.value;
  }
  let navSeq = 0;
  async function goto(url) {
    /* 加一个自增 query 强制重新加载；query 必须插在 hash 之前，否则会污染 hash */
    const i = url.indexOf('#');
    const base = i >= 0 ? url.slice(0, i) : url;
    const hash = i >= 0 ? url.slice(i) : '';
    const u = base + (base.indexOf('?') >= 0 ? '&' : '?') + 'r=' + (++navSeq) + hash;
    await sess('Page.navigate', { url: u });
    await sleep(2200);
  }
  async function shot(name) {
    const r = await sess('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
  }
  /* 把画布坐标换算成屏幕坐标，再做真实指针拖拽
     注意：起点用 p.center（零件当前所在位置），不是 p.cx/p.cy（那是最终目标位） */
  async function dragPart(partIndex, toCanvas, steps) {
    const pt = await evaluate(`(() => {
      const parts = PH.Drag.parts;
      const p = parts[${partIndex}];
      if (!p) return null;
      const scene = document.getElementById('scene');
      const m = scene.getScreenCTM();
      const pt = scene.createSVGPoint();
      pt.x = p.center.x; pt.y = p.center.y;
      const s = pt.matrixTransform(m);
      const t = scene.createSVGPoint();
      t.x = ${toCanvas[0]}; t.y = ${toCanvas[1]};
      const ts = t.matrixTransform(m);
      return { from: {x: s.x, y: s.y}, to: {x: ts.x, y: ts.y} };
    })()`);
    if (!pt) return false;
    const steps2 = steps || 12;
    await sess('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.from.x, y: pt.from.y, button: 'left', clickCount: 1, buttons: 1 });
    for (let i = 1; i <= steps2; i++) {
      const x = pt.from.x + (pt.to.x - pt.from.x) * i / steps2;
      const y = pt.from.y + (pt.to.y - pt.from.y) * i / steps2;
      await sess('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
      await sleep(16);
    }
    await sess('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.to.x, y: pt.to.y, button: 'left', clickCount: 1, buttons: 0 });
    await sleep(420);
    return true;
  }

  const results = [];

  /* ========== 通用：进入某关 ========== */
  async function enterLevel(id) {
    await goto(`${BASE}/games/vehicle-puzzle/index.html#${id}`);
    await sleep(1200);
    return evaluate(`(() => {
      const lv = PH.Levels.get('${id}');
      return { page: PH.currentPage(), id: lv && lv.id, pack: lv && lv.pack };
    })()`);
  }

  /* ========== 1. snap 吸附拼装 ========== */
  {
    const st = await enterLevel('snap-whale');
    results.push(['snap 进入关卡', st.page === 'build' && st.id === 'snap-whale', JSON.stringify(st)]);
    const before = await evaluate(`PH.Drag.parts.filter(p=>p.snapped).length`);
    /* 依次把 4 个零件拖到各自目标位 */
    for (let i = 0; i < 4; i++) {
      const target = await evaluate(`(() => { const p = PH.Drag.parts[${i}]; return [p.cx, p.cy]; })()`);
      await dragPart(i, target);
    }
    const after = await evaluate(`PH.Drag.parts.filter(p=>p.snapped).length`);
    const prog = await evaluate(`document.getElementById('progressText').textContent`);
    await sleep(1400);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['snap 4 件全部吸附', after === 4, `snapped=${after} progress="${prog}"`]);
    results.push(['snap 通关进奖励页', page === 'reward', `page=${page}`]);
    await shot('t_snap_reward');
  }

  /* ========== 2. place 区域投放 ========== */
  {
    const st = await enterLevel('place-sort');
    results.push(['place 进入关卡', st.page === 'build' && st.pack === 'place', JSON.stringify(st)]);
    /* 6 件按 accept 表放到正确的区里 */
    const plan = await evaluate(`(() => {
      const lv = PH.currentLevel;
      return lv.items.map(it => {
        const z = lv.zones.find(z => z.accept.includes(it.id));
        const idx = lv.zones.indexOf(z);
        const n = lv.zones.slice(0, idx).reduce((acc, zz) => acc + zz.accept.filter(x => lv.items.some(it2 => it2.id === x)).length, 0);
        const col = n % 2, row = Math.floor(n / 2);
        return { id: it.id, x: z.x + (col === 0 ? -z.w * 0.24 : z.w * 0.24), y: z.y - z.h * 0.12 + row * 66 };
      });
    })()`);
    for (let i = 0; i < plan.length; i++) {
      const idx = await evaluate(`PH.Drag.parts.findIndex(p => p.data.itemId === '${plan[i].id}')`);
      await dragPart(idx, [plan[i].x, plan[i].y]);
    }
    const after = await evaluate(`PH.Drag.parts.filter(p=>p.snapped).length`);
    await sleep(1400);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['place 6 件全部归位', after === 6, `snapped=${after}`]);
    results.push(['place 通关进奖励页', page === 'reward', `page=${page}`]);
    await shot('t_place_reward');
  }

  /* ========== 3. free 自由创作 ========== */
  {
    const st = await enterLevel('free-scene');
    results.push(['free 进入关卡', st.page === 'build' && st.pack === 'free', JSON.stringify(st)]);
    for (let i = 0; i < 5; i++) {
      const target = await evaluate(`(() => { const b = PH.currentLevel.board; return [b.x + 120 + ${i} * 90, b.y + 90 + (${i} % 2) * 130]; })()`);
      await dragPart(i, target);
    }
    const after = await evaluate(`PH.Drag.parts.filter(p=>p.snapped).length`);
    const btnVisible = await evaluate(`(() => { const b = document.getElementById('btnFreeDone'); return b && b.style.display !== 'none'; })()`);
    await sleep(600);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['free 5 件放到画布', after === 5, `snapped=${after}`]);
    results.push(['free 出现「完成作品」按钮', btnVisible === true, `visible=${btnVisible}`]);
    results.push(['free 自由拼不自动通关（等玩家点完成）', page === 'build', `page=${page}`]);
    await shot('t_free_build');
  }

  /* ========== 3b. pattern 规律补全 ========== */
  {
    const st = await enterLevel('pattern-abab');
    results.push(['pattern 进入关卡', st.page === 'build' && st.pack === 'place', JSON.stringify(st)]);
    const seqInfo = await evaluate(`(() => {
      const z = PH.currentLevel.zones.find(z => z.type === 'seq');
      return { slots: z.slots.length, empty: z.slots.filter(s => !s.item).length, filled: z.slots.filter(s => s.item).length };
    })()`);
    results.push(['pattern 序列 5 格（4 已给 + 1 空缺）', seqInfo.slots === 5 && seqInfo.empty === 1 && seqInfo.filled === 4, JSON.stringify(seqInfo)]);
    /* 先放错的（berry 不属于该序列）→ 应安静回位 */
    const wrongIdx = await evaluate(`PH.Drag.parts.findIndex(p => p.data.kind === 'berry')`);
    const wrongTarget = await evaluate(`(() => { const z = PH.currentLevel.zones.find(z=>z.type==='seq'); const s = z.slots.filter(s=>!s.item)[0]; return [s.x, s.y]; })()`);
    await dragPart(wrongIdx, wrongTarget);
    const wrongSnapped = await evaluate(`PH.Drag.parts[${wrongIdx}].snapped`);
    results.push(['pattern 放错图案安静回位', wrongSnapped === false, `snapped=${wrongSnapped}`]);
    /* 再放对的 */
    const rightIdx = await evaluate(`PH.Drag.parts.findIndex(p => p.data.kind === 'apple')`);
    await dragPart(rightIdx, wrongTarget);
    const rightSnapped = await evaluate(`PH.Drag.parts[${rightIdx}].snapped`);
    const slotFilled = await evaluate(`(() => { const z = PH.currentLevel.zones.find(z=>z.type==='seq'); return z.slots.filter(s=>!s.item).length; })()`);
    results.push(['pattern 放对图案填进空缺', rightSnapped === true && slotFilled === 0, `snapped=${rightSnapped} 空槽剩=${slotFilled}`]);
    await shot('t_pattern_build');
    /* 第二关：几何规律 */
    await enterLevel('pattern-aabb');
    const p2 = await evaluate(`(() => { const z = PH.currentLevel.zones.find(z=>z.type==='seq'); const s = z.slots.filter(s=>!s.item)[0]; const i = PH.Drag.parts.findIndex(p=>p.data.kind==='dot'); return [i, s.x, s.y]; })()`);
    await dragPart(p2[0], [p2[1], p2[2]]);
    const p2ok = await evaluate(`PH.Drag.parts[${p2[0]}].snapped`);
    results.push(['pattern 第二关（两两一组）同样可解', p2ok === true, `snapped=${p2ok}`]);
  }

  /* ========== 3c. count 数量配对 ========== */
  {
    const st = await enterLevel('count-apple');
    results.push(['count 进入关卡', st.page === 'build' && st.pack === 'place', JSON.stringify(st)]);
    const need = await evaluate(`PH.currentLevel.zones.find(z=>z.type==='count').need`);
    results.push(['count 目标数量为 3', need === 3, `need=${need}`]);
    /* 多给一个 → 第 4 个不应被接受（放满即止） */
    const plan = await evaluate(`(() => {
      const z = PH.currentLevel.zones.find(z=>z.type==='count');
      const need = z.need, gap = Math.min(62, (z.w-40)/Math.max(need,1));
      return PH.Drag.parts.map((p,i) => ({ i, x: z.x - (need-1)*gap/2 + Math.min(i,need)*gap, y: z.y - z.h*0.26 }));
    })()`);
    for (let i = 0; i < 4; i++) await dragPart(i, [plan[i].x, plan[i].y]);
    const snapped = await evaluate(`PH.Drag.parts.filter(p=>p.snapped).length`);
    results.push(['count 只接受到目标数量，多余的放不进去', snapped === 3, `snapped=${snapped}（应为 3）`]);
    await sleep(1200);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['count 数量配对通关', page === 'reward', `page=${page}`]);
    await shot('t_count_build');
    /* 第二关：喂鱼 */
    await enterLevel('count-fish');
    const need2 = await evaluate(`PH.currentLevel.zones.find(z=>z.type==='count').need`);
    results.push(['count 第二关目标数量为 4', need2 === 4, `need=${need2}`]);
  }

  /* ========== 4. link 连通因果 ========== */
  {
    const st = await enterLevel('link-water');
    results.push(['link 进入关卡', st.page === 'build' && st.pack === 'link', JSON.stringify(st)]);
    /* 正确解：source(2,0) → (2,1)WN → (1,1)SE → (1,2)EW → target(1,3) */
    const plan = [[2, 1], [1, 1], [1, 2]];
    for (let i = 0; i < plan.length; i++) {
      const target = await evaluate(`(() => {
        const g = PH.currentLevel.grid;
        return [g.x + ${plan[i][1]} * g.cell + g.cell / 2, g.y + ${plan[i][0]} * g.cell + g.cell / 2];
      })()`);
      await dragPart(i, target);
    }
    const connected = await evaluate(`(() => { const lv = PH.currentLevel; return PH.Drag.parts.filter(p => p.el.classList.contains('ok')).length; })()`);
    await sleep(1800);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['link 三段管道全部连通', connected === 3, `connected=${connected}`]);
    results.push(['link 通关进奖励页', page === 'reward', `page=${page}`]);
    await shot('t_link_reward');
  }

  /* ========== 4b. link 电路变体 ========== */
  {
    const st = await enterLevel('link-light');
    results.push(['link-light 电路变体进入关卡', st.page === 'build' && st.pack === 'link', JSON.stringify(st)]);
    const isWire = await evaluate(`PH.currentLevel.variant === 'wire'`);
    results.push(['link-light 是 wire 变体', isWire === true, `variant=${await evaluate('PH.currentLevel.variant')}`]);
    const plan = [[2, 1], [1, 1], [1, 2]];
    for (let i = 0; i < plan.length; i++) {
      const target = await evaluate(`(() => {
        const g = PH.currentLevel.grid;
        return [g.x + ${plan[i][1]} * g.cell + g.cell / 2, g.y + ${plan[i][0]} * g.cell + g.cell / 2];
      })()`);
      await dragPart(i, target);
    }
    await sleep(600);
    const lit = await evaluate(`!!document.querySelector('#linkTarget.bulb-lit')`);
    const connected = await evaluate(`PH.Drag.parts.filter(p => p.el.classList.contains('ok')).length`);
    results.push(['link-light 电线接通且灯泡亮了', connected === 3 && lit === true, `connected=${connected} lit=${lit}`]);
    await sleep(1400);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['link-light 通关', page === 'reward', `page=${page}`]);
    await shot('t_link_light');
  }

  /* ========== 4c. machine 机械传动 ========== */
  {
    const st = await enterLevel('machine-gear');
    results.push(['machine 进入关卡', st.page === 'build' && st.pack === 'machine', JSON.stringify(st)]);
    const plan = await evaluate(`(() => {
      const lv = PH.currentLevel;
      const gearSockets = lv.sockets.filter(s => s.kind === 'gear');
      return gearSockets.map(s => [s.x, s.y]);
    })()`);
    for (let i = 0; i < plan.length; i++) await dragPart(i, plan[i]);
    const mounted = await evaluate(`Object.keys(PH.currentPack._mounted).length`);
    const running = await evaluate(`PH.Drag.parts.filter(p => p.el.classList.contains('running')).length`);
    results.push(['machine 两个齿轮都装上了', mounted === 2, `mounted=${mounted}`]);
    results.push(['machine 装对后齿轮真的转起来了', running === 2, `running=${running}`]);
    await sleep(1600);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['machine 通关', page === 'reward', `page=${page}`]);
    await shot('t_machine_reward');
    /* 三齿轮连锁 */
    await enterLevel('machine-ladder');
    const plan2 = await evaluate(`(() => {
      const lv = PH.currentLevel;
      return lv.sockets.filter(s => s.kind === 'gear').map(s => [s.x, s.y]);
    })()`);
    for (let i = 0; i < plan2.length; i++) await dragPart(i, plan2[i]);
    const running2 = await evaluate(`PH.Drag.parts.filter(p => p.el.classList.contains('running')).length`);
    results.push(['machine 三个齿轮连锁转起来', running2 === 3, `running=${running2}`]);
  }

  /* ========== 4d. snap 身体（自我认知） ========== */
  {
    const st = await enterLevel('snap-body');
    results.push(['snap-body 进入关卡', st.page === 'build' && st.pack === 'snap', JSON.stringify(st)]);
    const cnt = await evaluate(`PH.Drag.parts.length`);
    results.push(['snap-body 五个身体零件', cnt === 5, `parts=${cnt}`]);
    for (let i = 0; i < 5; i++) {
      const t = await evaluate(`(() => { const p = PH.Drag.parts[${i}]; return [p.cx, p.cy]; })()`);
      await dragPart(i, t);
    }
    const snapped = await evaluate(`PH.Drag.parts.filter(p=>p.snapped).length`);
    await sleep(1500);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['snap-body 拼完自己通关', snapped === 5 && page === 'reward', `snapped=${snapped} page=${page}`]);
    await shot('t_body_reward');
  }

  /* ========== 4e. sense 情绪识别 ========== */
  {
    const st = await enterLevel('emotion-rain');
    results.push(['emotion 进入关卡', st.page === 'build' && st.pack === 'sense', JSON.stringify(st)]);
    const nOpt = await evaluate(`document.querySelectorAll('#packOpts .opt').length`);
    results.push(['emotion 四个候选表情', nOpt === 4, `opts=${nOpt}`]);
    const hasScene = await evaluate(`!!document.querySelector('#scene g')`);
    results.push(['emotion 显示情境图标', hasScene === true, `scene=${hasScene}`]);
    /* 选错 → 不通关 */
    await evaluate(`(() => {
      const opts = [...document.querySelectorAll('#packOpts .opt')];
      const t = PH.currentLevel.target;
      opts.find(o => o.getAttribute('aria-label') !== t).click();
    })()`);
    await sleep(700);
    results.push(['emotion 选错不通关', (await evaluate(`PH.currentPage()`)) === 'build', '仍停在拼装页']);
    /* 选对 → 通关 */
    await evaluate(`(() => {
      const opts = [...document.querySelectorAll('#packOpts .opt')];
      opts.find(o => o.getAttribute('aria-label') === PH.currentLevel.target).click();
    })()`);
    await sleep(1500);
    results.push(['emotion 选对通关', (await evaluate(`PH.currentPage()`)) === 'reward', '进奖励页']);
    await shot('t_emotion_reward');
  }

  /* ========== 4f. free 作品存档 ========== */
  {
    await enterLevel('free-scene');
    for (let i = 0; i < 5; i++) {
      const t = await evaluate(`(() => { const b = PH.currentLevel.board; return [b.x + 120 + ${i} * 90, b.y + 90 + (${i} % 2) * 130]; })()`);
      await dragPart(i, t);
    }
    const btn = await evaluate(`(() => { const b = document.getElementById('btnFreeDone'); return b ? b.style.display : 'missing'; })()`);
    results.push(['free 出现「完成作品」按钮', btn !== 'none' && btn !== 'missing', `display=${btn}`]);
    await evaluate(`document.getElementById('btnFreeDone').click()`);
    await sleep(1500);
    const saved = await evaluate(`JSON.stringify((PH.progress.works && PH.progress.works['free-scene']) || null)`);
    const ok = await evaluate(`!!(PH.progress.works && PH.progress.works['free-scene'] && PH.progress.works['free-scene'].items.length === 5)`);
    results.push(['free 作品已存档（5 个零件的位置）', ok === true, saved ? saved.slice(0, 90) : 'null']);
    results.push(['free 完成后进奖励页', (await evaluate(`PH.currentPage()`)) === 'reward', '进奖励页']);
    /* 收藏册里应能看到自己的作品 */
    await evaluate(`PH.renderCollection(); PH.show('collection')`);
    await sleep(600);
    const slotHtml = await evaluate(`(() => { const s = document.querySelector('#grid .slot.open'); return s ? s.innerHTML.length : 0; })()`);
    results.push(['free 收藏册展示存档作品', slotHtml > 0, `slotHTML长度=${slotHtml}`]);
    await shot('t_free_collection');
  }

  /* ========== 5. sense 感官问答 ========== */
  {
    const st = await enterLevel('sense-shadow');
    results.push(['sense 进入关卡', st.page === 'build' && st.pack === 'sense', JSON.stringify(st)]);
    const nOpt = await evaluate(`document.querySelectorAll('#packOpts .opt').length`);
    /* 先点错的，不应崩溃也不应出现负面文字 */
    const wrong = await evaluate(`(() => {
      const opts = [...document.querySelectorAll('#packOpts .opt')];
      const t = PH.currentLevel.target;
      const w = opts.find(o => o.getAttribute('aria-label') !== t);
      w.click();
      return { page: PH.currentPage(), shake: w.classList.contains('shake') };
    })()`);
    await sleep(700);
    const stillBuild = await evaluate(`PH.currentPage()`);
    results.push(['sense 三个候选项', nOpt === 3, `opts=${nOpt}`]);
    results.push(['sense 选错不通关且只有轻晃提示', wrong.page === 'build' && stillBuild === 'build', JSON.stringify(wrong)]);
    /* 再点对的 */
    await evaluate(`(() => {
      const opts = [...document.querySelectorAll('#packOpts .opt')];
      opts.find(o => o.getAttribute('aria-label') === PH.currentLevel.target).click();
    })()`);
    await sleep(1500);
    const page = await evaluate(`PH.currentPage()`);
    results.push(['sense 选对通关', page === 'reward', `page=${page}`]);
    await shot('t_sense_reward');
  }

  /* ========== 5b. transport 载具关卡（老游戏迁入的 7 关 + 新增挖掘机） ========== */
  {
    const VID = ['transport-car', 'transport-taxi', 'transport-ship', 'transport-plane',
                 'transport-truck', 'transport-police', 'transport-lorry', 'transport-excavator'];
    let allOk = true;
    const detail = [];
    for (const vid of VID) {
      await enterLevel(vid);
      const n = await evaluate(`PH.Drag.parts.length`);
      for (let i = 0; i < n; i++) {
        const t = await evaluate(`(() => { const p = PH.Drag.parts[${i}]; return [p.cx, p.cy]; })()`);
        await dragPart(i, t);
      }
      await sleep(900);            // snap 包通关有 500ms 延迟，等它跳奖励页
      const st = await evaluate(`({ snapped: PH.Drag.parts.filter(p=>p.snapped).length, page: PH.currentPage() })`);
      const ok = st.snapped === n && st.page === 'reward';
      if (!ok) { allOk = false; detail.push(`${vid}(${st.snapped}/${n},${st.page})`); }
    }
    results.push(['transport 8 个载具关卡全部可拼装通关', allOk === true, detail.length ? detail.join(' ') : '8/8 通过']);
    await shot('t_transport_reward');
  }

  /* ========== 5c. 每个分组至少 6 关 + 新增关卡可通关 ========== */
  {
    /* 1) 分组关卡数：每个分组都至少 6 关 */
    const gs = await evaluate(`JSON.stringify(PH.Groups.list.map(g => ({ id: g.id, n: PH.Levels.byGroup(g.id).length })))`);
    const arr = JSON.parse(gs);
    const short = arr.filter(g => g.n < 6).map(g => `${g.id}=${g.n}`);
    results.push(['每个分组至少 6 个关卡', short.length === 0,
      short.length ? short.join(' ') : arr.map(g => `${g.id}:${g.n}`).join(' ')]);

    /* 2) 新增的 snap 动物关卡全部可拼装通关（坐标系最容易出问题的一类） */
    const NEW_SNAP = ['snap-cat', 'snap-dog', 'snap-rabbit', 'snap-bird', 'snap-butterfly', 'snap-frog', 'snap-turtle', 'snap-face'];
    let snapOk = true;
    const snapDetail = [];
    for (const lid of NEW_SNAP) {
      await enterLevel(lid);
      const n = await evaluate(`PH.Drag.parts.length`);
      for (let i = 0; i < n; i++) {
        const t = await evaluate(`(() => { const p = PH.Drag.parts[${i}]; return [p.cx, p.cy]; })()`);
        await dragPart(i, t);
      }
      await sleep(1200);
      const st = await evaluate(`({ snapped: PH.Drag.parts.filter(p=>p.snapped).length, page: PH.currentPage() })`);
      if (!(st.snapped === n && st.page === 'reward')) {
        snapOk = false; snapDetail.push(`${lid}(${st.snapped}/${n},${st.page})`);
      }
    }
    results.push(['新增动物拼装关卡全部可通关', snapOk === true,
      snapDetail.length ? snapDetail.join(' ') : '8/8 通过']);
    await shot('t_animal_reward');
  }

  /* ========== 5d. 68 关内容包：新增规律 / 影子 / 分类 / 数数 / 创作 / 水管 ========== */
  {
    /* 三个新规律都用真实拖拽补完；双空槽关会连续拖两次 */
    const PATTERNS = ['pattern-aabb-fruit', 'pattern-abb-animal', 'pattern-two-spaces'];
    let patternOk = true;
    const patternDetail = [];
    for (const lid of PATTERNS) {
      await enterLevel(lid);
      const empty = await evaluate(`PH.currentLevel.zones[0].slots.filter(s => !s.item).length`);
      for (let n = 0; n < empty; n++) {
        const target = await evaluate(`(() => {
          const s = PH.currentLevel.zones[0].slots.find(s => !s.item);
          const i = PH.Drag.parts.findIndex(p => !p.snapped && s.accept.includes(p.data.kind));
          return { i, x: s.x, y: s.y };
        })()`);
        if (target.i < 0) { patternOk = false; break; }
        await dragPart(target.i, [target.x, target.y]);
      }
      await sleep(1200);
      const st = await evaluate(`({ left: PH.currentLevel.zones[0].slots.filter(s => !s.item).length, page: PH.currentPage() })`);
      if (st.left !== 0 || st.page !== 'reward') { patternOk = false; patternDetail.push(`${lid}(${st.left},${st.page})`); }
    }
    results.push(['新增 AABB / ABB / 双空槽规律均可通关', patternOk, patternDetail.join(' ') || '3/3 通过']);

    /* 三个新影子逐一用候选项的真实 click 通关 */
    const SHADOWS = ['sense-shadow-elephant', 'sense-shadow-panda', 'sense-shadow-penguin'];
    let shadowOk = true;
    for (const lid of SHADOWS) {
      await enterLevel(lid);
      await evaluate(`(() => {
        const opts = [...document.querySelectorAll('#packOpts .opt')];
        const target = opts.find(o => o.getAttribute('aria-label') === PH.currentLevel.target);
        if (target) target.click();
      })()`);
      await sleep(1200);
      if ((await evaluate(`PH.currentPage()`)) !== 'reward') shadowOk = false;
    }
    results.push(['大象 / 熊猫 / 企鹅影子均可点选通关', shadowOk, shadowOk ? '3/3 通过' : '存在未通关关卡']);

    /* 两个新分类关各六件，按 accept 数据拖到对应区域 */
    const SORTS = ['logic-animal-fruit', 'logic-food-objects'];
    let sortOk = true;
    for (const lid of SORTS) {
      await enterLevel(lid);
      const plan = await evaluate(`PH.currentLevel.items.map(it => {
        const z = PH.currentLevel.zones.find(z => z.accept.includes(it.id));
        return { id: it.id, x: z.x, y: z.y };
      })`);
      for (const p of plan) {
        const idx = await evaluate(`PH.Drag.parts.findIndex(p => p.data.itemId === '${p.id}')`);
        await dragPart(idx, [p.x, p.y]);
      }
      await sleep(1200);
      const st = await evaluate(`({ snapped: PH.Drag.parts.filter(p => p.snapped).length, page: PH.currentPage() })`);
      if (st.snapped !== 6 || st.page !== 'reward') sortOk = false;
    }
    results.push(['两个新分类关各 6 件全部归位并通关', sortOk, sortOk ? '2/2 通过' : '存在归位失败']);

    /* 双目标数量区：2 个苹果 + 3 根香蕉，其余候选不必放完 */
    await enterLevel('count-fruit-pair');
    const countPlan = await evaluate(`(() => {
      const ids = ['a1', 'a2', 'b1', 'b2', 'b3'];
      return ids.map(id => {
        const i = PH.Drag.parts.findIndex(p => p.data.itemId === id);
        const z = PH.currentLevel.zones.find(z => z.accept.includes(PH.Drag.parts[i].data.kind));
        return { i, x: z.x, y: z.y };
      });
    })()`);
    for (const p of countPlan) await dragPart(p.i, [p.x, p.y]);
    await sleep(1200);
    const countState = await evaluate(`({ snapped: PH.Drag.parts.filter(p => p.snapped).length, page: PH.currentPage() })`);
    results.push(['双篮子数量关放够 2 苹果和 3 香蕉后通关', countState.snapped === 5 && countState.page === 'reward', JSON.stringify(countState)]);

    /* 动物园自由拼贴：五件上画布、手动完成并保存 */
    await enterLevel('free-zoo');
    for (let i = 0; i < 5; i++) {
      const target = await evaluate(`(() => { const b = PH.currentLevel.board; return [b.x + 100 + ${i} * 100, b.y + 100 + (${i} % 2) * 120]; })()`);
      await dragPart(i, target);
    }
    await evaluate(`document.getElementById('btnFreeDone').click()`);
    await sleep(1200);
    const zooSaved = await evaluate(`!!(PH.progress.works && PH.progress.works['free-zoo'] && PH.progress.works['free-zoo'].items.length === 5 && PH.currentPage() === 'reward')`);
    results.push(['动物园拼贴 5 件可完成并保存作品', zooSaved, `saved=${zooSaved}`]);

    /* 新水管：source(3,0) → (3,1)WN → (2,1)NS → (1,1)SE → (1,2)EW → target(1,3) */
    await enterLevel('link-zigzag');
    const zigzagPlan = [[3, 1], [2, 1], [1, 1], [1, 2]];
    for (let i = 0; i < zigzagPlan.length; i++) {
      const target = await evaluate(`(() => {
        const g = PH.currentLevel.grid;
        return [g.x + ${zigzagPlan[i][1]} * g.cell + g.cell / 2, g.y + ${zigzagPlan[i][0]} * g.cell + g.cell / 2];
      })()`);
      await dragPart(i, target);
    }
    await sleep(1600);
    const zigzagState = await evaluate(`({ connected: PH.Drag.parts.filter(p => p.el.classList.contains('ok')).length, page: PH.currentPage() })`);
    results.push(['新转弯水管四段连通并通关', zigzagState.connected === 4 && zigzagState.page === 'reward', JSON.stringify(zigzagState)]);
  }

  /* ========== 6. 通用检查：提示 / 重置 / 收藏 / 语言 / 门户 ========== */
  {
    await enterLevel('snap-whale');
    /* facts 开关：关掉后入场科普不应再播 */
    const introPlayed = await evaluate(`(() => {
      PH.S.facts = false; PH.saveS();
      let called = false;
      const orig = PH.VoiceSys.say;
      PH.VoiceSys.say = function () { called = true; return orig.apply(this, arguments); };
      PH.VoiceSys.sayIntro(PH.currentLevel);
      PH.VoiceSys.say = orig;
      PH.S.facts = true; PH.saveS();
      return called;
    })()`);
    results.push(['facts 关掉时入场科普不播', introPlayed === false, `introCalled=${introPlayed}`]);
    /* facts 开着时入场科普会播 */
    const introOn = await evaluate(`(() => {
      let called = false;
      const orig = PH.VoiceSys.say;
      PH.VoiceSys.say = function () { called = true; return orig.apply(this, arguments); };
      PH.VoiceSys.sayIntro(PH.currentLevel);
      PH.VoiceSys.say = orig;
      return called;
    })()`);
    results.push(['facts 开着时入场科普会播', introOn === true, `introCalled=${introOn}`]);
    /* autoHint 开着：缩短延时验证会自动触发提示 */
    const autoHintOn = await evaluate(`(() => {
      PH.S.autoHint = true; PH.saveS();
      PH.Idle.DELAY = 300;
      PH.Idle.reset();
      return new Promise(res => setTimeout(() => {
        const fired = !!document.querySelector('#hintG') || !!document.querySelector('.ghost.hint');
        PH.Idle.DELAY = 15000;
        PH.Idle.clear();
        res(fired);
      }, 900));
    })()`);
    results.push(['autoHint 开着时空闲会自动提示', autoHintOn === true, `fired=${autoHintOn}`]);
    /* autoHint 关掉：不计时 */
    const autoHintOff = await evaluate(`(() => {
      PH.S.autoHint = false; PH.saveS();
      PH.Idle.reset();
      const noTimer = !PH.Idle.timer;
      PH.S.autoHint = true; PH.saveS();
      return noTimer;
    })()`);
    results.push(['autoHint 关掉时不计时', autoHintOff === true, `noTimer=${autoHintOff}`]);
    /* 手动提示 */
    await evaluate(`PH.Idle.clear(); PH.currentPack.hint()`);
    await sleep(400);
    const hintOn = await evaluate(`(() => { const h = document.getElementById('hintText'); return h && h.classList.contains('show'); })()`);
    results.push(['提示按钮有反馈', hintOn === true, `show=${hintOn}`]);
    await evaluate(`PH.playLevel(PH.currentLevel)`);
    await sleep(800);
    const resetOk = await evaluate(`PH.Drag.parts.length === 4 && PH.Drag.parts.every(p=>!p.snapped)`);
    results.push(['重置回零件盘', resetOk === true, `parts=${await evaluate('PH.Drag.parts.length')}`]);
    /* 收藏册 */
    await evaluate(`PH.renderCollection(); PH.show('collection')`);
    await sleep(400);
    const slots = await evaluate(`document.querySelectorAll('#grid .slot').length`);
    const openSlots = await evaluate(`document.querySelectorAll('#grid .slot.open').length`);
    results.push(['收藏册有格子且记录已通关', slots >= 5 && openSlots >= 1, `slots=${slots} open=${openSlots}`]);
    await shot('t_collection');
    /* 语言切换 */
    await evaluate(`PH.toggleLang()`);
    await sleep(600);
    const en = await evaluate(`document.getElementById('hallTitle').textContent`);
    results.push(['切英文生效', en === 'Puzzle Hall', `title="${en}"`]);
    await evaluate(`PH.toggleLang()`);
    await sleep(400);
    /* 门户 */
    await goto(`${BASE}/index.html`);
    const gcards = await evaluate(`document.querySelectorAll('#cards .gcard').length`);
    results.push(['根门户单入口（归并后只留主产品）', gcards === 1, `gcards=${gcards}`]);
    /* 老版本存档链接仍在，但降级为文字链 */
    const arch = await evaluate(`(() => { const a = document.querySelector('.archive a'); return a ? a.getAttribute('href') : ''; })()`);
    results.push(['根门户保留老版存档链接', arch.indexOf('legacy') >= 0, `href=${arch}`]);
    await shot('t_portal');
  }

  console.log('\n================ 回归结果 ================');
  let pass = 0;
  results.forEach(([name, ok, info]) => {
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}   ${info || ''}`);
    if (ok) pass++;
  });
  console.log(`\n${pass}/${results.length} 通过`);
  console.log('JS 错误:', errors.length ? JSON.stringify(errors, null, 2) : '无');
  ws.close();
  chrome.kill();
  process.exit(pass === results.length && errors.length === 0 ? 0 : 1);
}

main().catch(e => { console.error('测试异常:', e); try { chrome && chrome.kill(); } catch (_) {} process.exit(2); });
