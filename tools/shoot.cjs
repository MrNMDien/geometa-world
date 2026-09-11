// Chup man hinh app (dev server) bang Chrome headless qua CDP — dung de soat giao dien.
// Chay: node tools/shoot.cjs   (can dev server o http://localhost:8787)
// Ket qua: .impeccable/review/*.png
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.join(__dirname, '..', '.impeccable', 'review');
const URL0 = process.env.SHOOT_URL || 'http://localhost:8787/';
fs.mkdirSync(OUT, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function main() {
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
  const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + prof, '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let tabs;
  for (let i = 0; i < 40; i++) { try { tabs = await (await fetch('http://127.0.0.1:9333/json')).json(); break; } catch (e) { await sleep(250); } }
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const pend = {};
  ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const evalJs = async expr => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.result || {};
  const size = async (w, h, mobile) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: !!mobile });
  const shot = async (name, full) => {
    // bat anh lazy tai ngay + cho anh tai xong (toi da 8s) truoc khi chup
    await evalJs("(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');const t=Date.now();while(Date.now()-t<8000&&[...document.images].some(i=>!i.complete))await new Promise(r=>setTimeout(r,200));return 1})()");
    let clip;
    if (full) {
      const r = await evalJs('({w: document.documentElement.clientWidth, h: document.documentElement.scrollHeight})');
      clip = { x: 0, y: 0, width: r.value.w, height: Math.min(r.value.h, 6000), scale: 1 };
    }
    const res = await send('Page.captureScreenshot', Object.assign({ format: 'png', captureBeyondViewport: !!full }, clip ? { clip } : {}));
    fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(res.result.data, 'base64'));
    console.log('saved', name);
  };
  await send('Page.enable'); await send('Runtime.enable');
  const go = async () => { await send('Page.navigate', { url: URL0 }); await sleep(3500); };

  const steps = JSON.parse(process.argv[2] || 'null') || [
    { w: 1440, h: 900, name: 'desktop', full: true, js: "localStorage.setItem('geometa_user','Minh')", reload: true },
    { w: 1440, h: 900, name: 'desktop-lesson', js: "openLesson(S.order[40].id).then(()=>{S.L.i=1;renderLesson()})", wait: 2500 },
    { w: 1440, h: 900, name: 'desktop-quiz', js: "startQuiz(); answerQuiz(0)", wait: 1200 },
    { w: 1440, h: 900, name: 'desktop-lookup', js: "switchTab('lookup'); openCountry('JP')", wait: 2500, full: true },
    { w: 390, h: 844, mobile: true, name: 'mobile', full: true, js: "switchTab('path')", wait: 1500 },
    { w: 390, h: 844, mobile: true, name: 'mobile-lesson', js: "openLesson(S.order[40].id).then(()=>{S.L.i=1;renderLesson()})", wait: 2500, full: true }
  ];
  await size(1440, 900);
  await go();
  for (const s of steps) {
    await size(s.w, s.h, s.mobile);
    if (s.js) { await evalJs(s.js); }
    if (s.reload) await go();
    await sleep(s.wait || 800);
    await evalJs('window.scrollTo(0,0)');
    await shot(s.name, s.full);
  }
  ws.close(); ch.kill();
}
main().catch(e => { console.error(e); process.exit(1); });
