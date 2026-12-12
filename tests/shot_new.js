/* 新增关卡的画面截图，用于人工核查画风一致性 */
const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const PORT = 9390;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
function get(p) {
  return new Promise((res, rej) => {
    http.get({ host: '127.0.0.1', port: PORT, path: p }, r => {
      let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });
}
let ws, id = 0, pend = new Map();
function send(m, p) {
  const i = ++id;
  return new Promise((res, rej) => { pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method: m, params: p || {} })); });
}
(async () => {
  const ch = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run',
    '--remote-debugging-port=' + PORT, '--user-data-dir=C:/Users/donghao/AppData/Local/Temp/cdp-shot',
    '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });
  let url;
  for (let i = 0; i < 40; i++) {
    try { const l = await get('/json/list'); const p = l.find(t => t.type === 'page'); if (p) { url = p.webSocketDebuggerUrl; break; } } catch (e) { }
    await sleep(400);
  }
  ws = new WebSocket(url);
  await new Promise(r => ws.onopen = r);
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) {
      const p = pend.get(m.id); pend.delete(m.id);
      m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result);
    }
  };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
  const ev = async x => {
    const r = await send('Runtime.evaluate', { expression: x, returnByValue: true });
    if (r.exceptionDetails) return 'EXC';
    return r.result.value;
  };
  const shot = async n => {
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    fs.writeFileSync('tests/.shots/' + n + '.jpg', Buffer.from(r.data, 'base64'));
    console.log('saved', n);
  };
  const drag = async (idx, tx, ty) => {
    const pt = JSON.parse(await ev(`(function(){var p=PH.Drag.parts[${idx}];if(!p)return null;var s=document.getElementById('scene');var m=s.getScreenCTM();var q=s.createSVGPoint();q.x=p.center.x;q.y=p.center.y;var a=q.matrixTransform(m);var q2=s.createSVGPoint();q2.x=${tx};q2.y=${ty};var b=q2.matrixTransform(m);return JSON.stringify([a.x,a.y,b.x,b.y])})()`));
    if (!pt) return;
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt[0], y: pt[1], button: 'left', clickCount: 1, buttons: 1 });
    for (let k = 1; k <= 12; k++) { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pt[0] + (pt[2] - pt[0]) * k / 12, y: pt[1] + (pt[3] - pt[1]) * k / 12, button: 'left', buttons: 1 }); await sleep(18); }
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt[2], y: pt[3], button: 'left', clickCount: 1, buttons: 0 });
    await sleep(280);
  };

  await send('Page.navigate', { url: 'http://127.0.0.1:8767/games/vehicle-puzzle/index.html' });
  await sleep(2600);

  const SHOTS = [
    ['n_cat', 'snap-cat', 'snap'],
    ['n_bird', 'snap-bird', 'snap'],
    ['n_frog', 'snap-frog', 'snap'],
    ['n_face', 'snap-face', 'snap'],
    ['n_logic', 'logic-sea', 'place'],
    ['n_pattern', 'pattern-animal', 'place'],
    ['n_count', 'count-duck', 'place'],
    ['n_sense', 'sense-shadow-bird', 'sense'],
    ['n_link', 'link-up', 'link'],
    ['n_free', 'free-forest', 'free'],
  ];
  for (const [name, lid, kind] of SHOTS) {
    await ev(`PH.playLevel(PH.Levels.get(${JSON.stringify(lid)}))`);
    await sleep(900);
    if (kind === 'snap') {
      const n = await ev('PH.Drag.parts.length');
      for (let i = 0; i < n; i++) {
        const t = JSON.parse(await ev(`(function(){var p=PH.Drag.parts[${i}];return JSON.stringify([p.cx,p.cy])})()`));
        await drag(i, t[0], t[1]);
      }
      await sleep(1400);
    }
    await shot(name);
  }
  ws.close(); ch.kill(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
