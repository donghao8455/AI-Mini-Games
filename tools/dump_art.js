/* =====================================================================
 * tools/dump_art.js —— 把现有矢量图形渲染成 PNG，并导出各零件包围盒
 *
 * 只在「把矢量美术换成 AI 插画」时用（feat/art-ai-illustration 分支）：
 *   1. 导出每个物品 / 每关图形的 SVG 片段与 getBBox()（画布坐标）
 *   2. 把每关的完整图形（base + baseUnder + overlay + 全部零件）与
 *      每个零件单独渲染成透明底 PNG（2 倍画布分辨率）
 * 产出全部写到仓库外的临时目录（ART_OUT），不污染仓库。
 *
 * 用法：
 *   node tools/dump_art.js [输出目录]
 *   （默认 C:/Users/donghao/AppData/Local/Temp/puzzle-art/vec）
 * ===================================================================== */
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = process.argv[2] || path.join(os.tmpdir(), 'puzzle-art', 'vec');
const PAGE = 'file:///' + path.join(ROOT, 'games', 'vehicle-puzzle', 'index.html').replace(/\\/g, '/') + '?noimg=1';
const PORT = 9345;
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const profile = path.join(os.tmpdir(), 'dump-art-profile');
const SCALE = 2;                 // 画布 1080×608 → 2160×1216
const VW = 1080, VH = 608;

function get(p) {
  return new Promise((res, rej) => {
    http.get({ host: '127.0.0.1', port: PORT, path: p }, r => {
      let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

let chrome, ws, msgId = 0;
const pending = new Map();
function send(method, params) {
  const id = ++msgId;
  return new Promise((res, rej) => {
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params: params || {} }));
  });
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(profile, { recursive: true });
  chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--allow-file-access-from-files',
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--window-size=1400,900', 'about:blank'
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 40 && !wsUrl; i++) {
    try {
      const list = await get('/json/list');
      const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch (e) {}
    if (!wsUrl) await sleep(500);
  }
  if (!wsUrl) throw new Error('CDP 未就绪');
  ws = new WebSocket(wsUrl);
  await new Promise(r => ws.onopen = r);
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result);
    }
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });

  async function evaluate(expr) {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval error');
    return r.result.value;
  }

  await send('Page.navigate', { url: PAGE });
  await sleep(2500);

  /* ---- 1. 导出 SVG 片段 + 包围盒 ---- */
  const layout = await evaluate(`(() => {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', 2400); svg.setAttribute('height', 1400);
    svg.setAttribute('viewBox', '0 0 2400 1400');
    svg.style.position = 'absolute'; svg.style.left = '-99999px'; svg.style.top = '0';
    document.body.appendChild(svg);
    const g = document.createElementNS(NS, 'g');
    svg.appendChild(g);
    const bb = html => { g.innerHTML = html; const b = g.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    const out = { items: {}, levels: {} };
    Object.keys(PH.Art.items).forEach(id => {
      const html = PH.Art.item(id);
      out.items[id] = { html: html, bb: bb(html) };
    });
    Object.keys(PH.Art.defs).forEach(id => {
      const a = PH.Art.get(id);
      const base = a.base || '', baseUnder = a.baseUnder || '', overlay = a.overlay || '';
      /* 拼装完成后的真实叠放顺序：BaseUnder → under 零件 → Base → overlay → over 零件 */
      const byZ = (p, q) => (p.z || 0) - (q.z || 0);
      const under = a.parts.filter(p => p.layer === 'under').sort(byZ).map(p => p.art).join('');
      const over = a.parts.filter(p => p.layer !== 'under').sort(byZ).map(p => p.art).join('');
      out.levels[id] = {
        base: base, baseUnder: baseUnder, overlay: overlay,
        full: baseUnder + under + base + overlay + over,
        parts: a.parts.map(p => ({ id: p.id, name: p.name, layer: p.layer || 'over', z: p.z || 0, dragScale: p.dragScale || 0, html: p.art, bb: bb(p.art) }))
      };
    });
    g.remove(); svg.remove();
    return out;
  })()`);
  fs.writeFileSync(path.join(OUT, 'layout.json'), JSON.stringify(layout, null, 1));
  console.log('layout.json:', Object.keys(layout.items).length, 'items,', Object.keys(layout.levels).length, 'levels');

  /* ---- 2. 渲染 PNG ---- */
  await send('Emulation.setDeviceMetricsOverride', { width: VW * SCALE, height: VH * SCALE, deviceScaleFactor: 1, mobile: false });
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });

  const tmpSvg = path.join(OUT, '_render.svg');
  /* 渲染前把 .hit 透明命中区摘掉：脱离页面 CSS 后它会变成一块黑矩形，
     既污染参考图，也会让零件蒙版变成整块矩形。 */
  const stripHit = s => s.replace(/<[a-zA-Z]+\b[^>]*class="hit"[^>]*\/>/g, '');
  /* 单独渲染零件时补上 base 里的 <defs>（出租车的棋盘格图案就定义在 base 里） */
  const defsOf = s => (s.match(/<defs>[\s\S]*?<\/defs>/g) || []).join('');
  async function render(inner, file) {
    const doc = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + VW + ' ' + VH + '" width="' + (VW * SCALE) + '" height="' + (VH * SCALE) + '">' + inner + '</svg>';
    fs.writeFileSync(tmpSvg, doc, 'utf8');
    await send('Page.navigate', { url: 'file:///' + tmpSvg.replace(/\\/g, '/') + '?t=' + Date.now() });
    await sleep(260);
    const r = await send('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: VW * SCALE, height: VH * SCALE, scale: 1 }
    });
    fs.writeFileSync(path.join(OUT, file), Buffer.from(r.data, 'base64'));
  }

  for (const id of Object.keys(layout.levels)) {
    const lv = layout.levels[id];
    const defs = defsOf(lv.base + lv.baseUnder + lv.overlay);
    await render(stripHit(lv.full), 'full_' + id + '.png');
    /* base / baseUnder / overlay 单独渲染：切零件时要算「被谁挡住」，
       under 层的零件（车轮、机翼）有一部分是藏在 base 和上层零件后面的 */
    if (lv.baseUnder) await render(stripHit(lv.baseUnder), 'baseUnder_' + id + '.png');
    if (lv.base) await render(stripHit(lv.base), 'base_' + id + '.png');
    if (lv.overlay) await render(stripHit(lv.overlay), 'overlay_' + id + '.png');
    for (const p of lv.parts) await render(defs + stripHit(p.html), 'part_' + id + '__' + p.id + '.png');
    console.log('rendered', id, lv.parts.length + 1, 'png');
  }
  for (const id of Object.keys(layout.items)) {
    await render(layout.items[id].html, 'item_' + id + '.png');
  }
  console.log('rendered', Object.keys(layout.items).length, 'items');

  ws.close();
  chrome.kill();
}

main().catch(e => { console.error('dump_art 失败:', e); try { chrome && chrome.kill(); } catch (_) {} process.exit(2); });
