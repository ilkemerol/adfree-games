// Makes every picture of the studio sign from one drawing: node tools/brand.mjs
//   in:  tools/sign.webp (the sign, transparent, about 1000 px)
//   out: img/sign.webp, img/favicon.png, img/touch-icon.png, img/og/*.jpg
// Needs Node 22 or later and Google Chrome (set CHROME if it is not in /Applications). Nothing to install.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';

const root = join(import.meta.dirname, '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
let sheet = '';
const server = createServer((q, r) => {
  const url = decodeURIComponent(q.url.split('?')[0]);
  if (url === '/sheet') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return r.end(sheet); }
  const file = join(root, url);
  if (!file.startsWith(root) || !existsSync(file)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }); r.end(readFileSync(file));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));

const profile = mkdtempSync(join(tmpdir(), 'brand-'));
const chrome = spawn(process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));
const portFile = join(profile, 'DevToolsActivePort');
for (let i = 0; !existsSync(portFile); i++) { if (i > 100) throw new Error('Chrome did not start'); await wait(100); }
const port = readFileSync(portFile, 'utf8').split('\n')[0];
const tab = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
const socket = new WebSocket(tab.webSocketDebuggerUrl), pending = new Map();
await new Promise((ok, no) => { socket.onopen = ok; socket.onerror = no; });
let id = 0, loaded = () => {};
socket.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.method === 'Page.loadEventFired') loaded();
  if (pending.has(m.id)) { const [ok, no] = pending.get(m.id); pending.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); }
};
const send = (method, params = {}) => new Promise((ok, no) => { pending.set(++id, [ok, no]); socket.send(JSON.stringify({ id, method, params })); });
await send('Page.enable');
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });

async function shot(out, width, height, html, settle = 300) {
  sheet = `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="/">${html}`;
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  const ready = new Promise(r => loaded = r);
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/sheet` });
  await ready; await wait(settle);
  const format = { '.webp': 'webp', '.png': 'png', '.jpg': 'jpeg' }[extname(out)];
  const { data } = await send('Page.captureScreenshot', { format, ...(format === 'png' ? {} : { quality: format === 'webp' ? 90 : 84 }) });
  writeFileSync(join(root, out), Buffer.from(data, 'base64'));
  console.log(out, `${Math.round(data.length * .75 / 1024)} KB`);
}

// The sign without its empty margin, centred on a square; ground and corner are optional.
const sign = (size, pad, ground = 'transparent', corner = 0) => `</head><body style="margin:0;background:none"><canvas width="${size}" height="${size}" style="display:block"></canvas><script type="module">
  const i = new Image(); i.src = 'tools/sign.webp'; await i.decode();
  const t = new OffscreenCanvas(i.width, i.height).getContext('2d'); t.drawImage(i, 0, 0);
  const d = t.getImageData(0, 0, i.width, i.height).data; let a = i.width, b = i.height, c = 0, e = 0;
  for (let y = 0; y < i.height; y++) for (let x = 0; x < i.width; x++) if (d[(y * i.width + x) * 4 + 3] > 12) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); }
  const g = document.querySelector('canvas').getContext('2d'), s = ${size}, w = c - a + 1, h = e - b + 1, k = s * (1 - 2 * ${pad}) / Math.max(w, h);
  g.fillStyle = '${ground}'; g.beginPath(); g.roundRect(0, 0, s, s, s * ${corner}); g.fill();
  g.imageSmoothingQuality = 'high'; g.drawImage(i, a, b, w, h, (s - w * k) / 2, (s - h * k) / 2, w * k, h * k);
</script></body></html>`;
await shot('img/sign.webp', 176, 176, sign(176, .015));
await shot('img/favicon.png', 96, 96, sign(96, .1, '#1f2d55', .22));
await shot('img/touch-icon.png', 180, 180, sign(180, .14, '#1f2d55'));

// Pictures for shared links, 1200 x 630: each page's own world, the studio sign in the corner.
const page = f => readFileSync(join(root, f), 'utf8');
const stack = page('index.html').match(/<ul class="stack"[\s\S]*?<\/ul>/)[0].replace(/ href="[^"]*"/g, '');
const fan = page('lumiset/index.html').match(/<div class="fan"[\s\S]*?<\/div>/)[0].replaceAll('../', '');
const pictures = {
  home: [`main{background:linear-gradient(#f3f7fe,#e6eefa)}h1{font-size:92px;line-height:.98}.t{top:84px;width:560px}.stack{--u:158px;position:absolute;right:66px;top:52px;margin:0}.gold{animation:none!important}.b{position:absolute;left:0;right:0;bottom:0;height:112px;background:url(img/tensile/bench.webp) 0 0/1100px;box-shadow:inset 0 14px 0 #e9b368,inset 0 4px 0 #ffe2a8}`,
    `<span class="sun"></span><div class="b"></div><div class="t"><h1>Six small<br>worlds.<br>Not a<br>single ad.</h1></div>${stack}`],
  tidefill: [`main{background:url(img/tidefill/coast-wide.webp) 50% 12%/1500px}.t{left:0;right:0;top:26px}.t img{width:470px;margin:auto}.pool{position:absolute!important;left:320px;top:130px;width:560px;max-width:none!important}`,
    `<div class="t"><img src="img/tidefill/logo.webp" alt=""></div><div class="pool" data-sets="scallop,star" data-show="rest"></div>`],
  tensile: [`main{background:url(img/tensile/bench.webp) 30% 20%/1180px}.t{top:92px}.t img{width:560px}.t p{font:400 47px/1.1 "Alfa Slab One";color:#2b1402}.light{position:absolute;left:-40px;top:40px;width:760px;height:440px;transform:skewX(-9deg);background:linear-gradient(#f8d18d,#f0c077);opacity:.85;filter:blur(1.5px)}.board{position:absolute!important;right:40px;top:58px;width:470px!important;--n:80px!important;aspect-ratio:1/1.1!important;color:#2b1402}`,
    `<div class="light"></div><div class="t"><img src="img/tensile/logo.webp" alt=""><p>Sums you can<br>pull tight.</p></div><div class="board"><p class="plate"><span></span></p><div class="ropes"></div></div>`, 4300],
  snugdock: [`main{background:#05070f url(img/snugdock/stars.webp) 0 0/1200px}.g{position:absolute;width:980px;max-width:none;left:560px;top:110px;filter:drop-shadow(0 0 60px rgba(255,140,70,.5))}.t{top:120px}.t img{width:620px}.t p{font:400 50px/1.12 Righteous;color:#fff}.s{position:absolute;left:800px;top:190px;width:150px;rotate:34deg;z-index:5}.s2{left:1010px;top:60px;width:84px}`,
    `<img class="g" src="img/snugdock/globe-orange.webp" alt=""><img class="s" src="img/snugdock/ship-purple-shut.webp" alt=""><img class="s s2" src="img/snugdock/ship-green-shut.webp" alt=""><div class="t"><img src="img/snugdock/logo.webp" alt=""><p>Find the shuttle<br>it fits.</p></div>`],
  rakestone: [`main{background:url(img/rakestone/ground.webp) 0 0/100% 100%;--c:58px}.t{top:206px}.t img{width:560px}.t p{font-weight:900;font-size:41px;line-height:1.14;color:#2c2a25;letter-spacing:-.015em}.s{position:absolute;right:70px;top:188px;width:430px}`,
    `<span class="drive"></span><img class="s" src="img/rakestone/still.webp" alt=""><div class="t"><img src="img/rakestone/logo.webp" alt=""><p>You never touch the stones.<br>You drive the edge.</p></div>`],
  lumiset: [`main{background:radial-gradient(60% 60% at 50% 0,rgba(255,227,176,.65),rgba(255,214,170,.2) 48%,transparent 76%),linear-gradient(#5b47b0,#3a2c86 46%,#2a2160)}.t{left:0;right:0;text-align:center;top:40px}.t img{width:560px;margin:auto}.t p{font-weight:900;font-size:36px;color:#fff}.fan{position:absolute!important;left:250px;right:0;top:268px;margin:0!important;height:300px;text-align:center}.fan .gc{--w:186px!important}`,
    `<div class="t"><img src="img/lumiset/logo.webp" alt=""><p>Everything on this table belongs somewhere.</p></div>${fan}`],
  postlet: [`main{background:#a94a31}.sheet1{position:absolute;inset:-10px 40px 40px;border-radius:0 0 14px 8px;background:repeating-linear-gradient(#f9f2e6 0 31px,#e3d5bd 31px 32px);box-shadow:3px 4px 0 #efe2cb,6px 8px 0 #dfceb1,8px 14px 26px rgba(62,18,6,.5)}.t{left:104px;top:96px}.t h1{font:600 150px/1 Fraunces;color:#3a3530;letter-spacing:-.02em}.t p{font:600 54px/1 Caveat;color:#3f5f86}figure{position:absolute;padding:12px;background:#fffdf7;box-shadow:0 14px 26px rgba(60,40,16,.35);width:440px}figure img{width:100%}.f1{right:96px;top:36px;rotate:4deg}.f2{right:190px;top:262px;rotate:-4deg}.by{left:104px!important;bottom:80px!important}`,
    `<div class="sheet1"></div><div class="t"><h1>Postlet</h1><p>A quiet notebook for<br>a new language.</p></div><figure class="f1"><i class="tape"></i><img src="img/postlet/tr-kapadokya-balon.webp" alt=""></figure><figure class="f2"><i class="tape"></i><img src="img/postlet/postcard-galata.webp" alt=""></figure>`],
};
const frame = `body{width:1200px;height:630px;overflow:hidden;position:relative}main{position:absolute;inset:0;overflow:hidden}.t{position:absolute;z-index:20;left:64px}.t p{margin-top:14px}
.by{position:absolute;left:40px;bottom:34px;z-index:40;display:flex;align-items:center;gap:10px;padding:8px 22px 9px 14px;border-radius:18px;font-weight:800;font-size:27px;background:linear-gradient(#fff,#eef3fb);box-shadow:0 3px 0 #b5c7e4,0 10px 24px rgba(10,16,40,.35)}.by img{width:46px}`;
mkdirSync(join(root, 'img/og'), { recursive: true });
for (const [name, [css, body, settle]] of Object.entries(pictures))
  await shot(`img/og/${name}.jpg`, 1200, 630, `<link rel="stylesheet" href="site.css">${name === 'lumiset' ? '<link rel="stylesheet" href="lumiset/page.css">' : ''}<style>${frame}${css}</style></head><body><main>${body}</main><p class="by"><img src="img/sign.webp" alt=""><span>AdFree Games</span></p><script src="site.js"></script></body></html>`, settle ?? 1500);

socket.close(); server.close();
await new Promise(r => { chrome.once('exit', r); chrome.kill(); });
rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
