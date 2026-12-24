// Loaded by site.js when a board (.pit) comes near the screen.
(() => {
const { base, still, $$, add } = window.play;
// Rakestone: a board of 5 x 6 cells with the game's rule and its first five levels. Side 0 top, 1 bottom, 2 left, 3 right; d ^ 1 is the side across.
// Opening: side, first cell, length, colour. Stone: form, colour, first cell. Pull: side, cells.
const push = [[0, 1], [0, -1], [1, 0], [-1, 0]], stoneForms = ['#', '##', '#/#', '###', '', '', '', '', '#./##', '.#/##'];
const pitLevels = [
  ['212A 342B', '2A07 1B21', '24'], ['213A 313B', '1B11 1B16 3A21', '12 24'], ['113B 233A', '3A05 2B11 2A19 8B21', '04 25'],
  ['013B 122C 233A', '1A10 9B14 8C22 0B23', '31 05 21'], ['032B 112A 132B 213C 242C 313A', '0A08 3C10 1B18 2C21 2A22 0B29', '03 12 25'],
].map(([gates, stones, way]) => ({
  gates: gates.split(' ').map(g => ({ s: +g[0], a: +g[1], n: +g[2], c: g[3] })),
  stones: stones.split(' ').map(t => { const cells = stoneForms[t[0]].split('/').flatMap((l, y) => [...l].flatMap((h, x) => h === '#' ? [[x, y]] : [])), i = +t.slice(2); return { art: t.slice(0, 2), c: t[1], cells, at: [i % 5 - cells[0][0], i / 5 | 0] }; }),
  way: way.split(' ').map(m => [+m[0], +m[1]]),
}));
// One pull, cell by cell: where every stone stands after each cell. null has left; how[i] is the side it left through. A jam ends the list.
function pullSteps({ gates, stones }, from, d) {
  const [vx, vy] = push[d], steps = [Object.assign(from.slice(), { how: {} })];
  const on = (i, [x, y]) => stones[i].cells.map(([a, b]) => [x + a, y + b]), deep = (i, p) => Math.min(...on(i, p).map(([x, y]) => [y + 1, 6 - y, x + 1, 5 - x][d]));
  const fits = (i, p, s) => gates.some(g => g.s === s && g.c === stones[i].c && on(i, p).every(q => q[s >> 1] >= g.a && q[s >> 1] < g.a + g.n));
  for (let k = 1; k <= (vx ? 5 : 6); k++) {
    const now = Object.assign(steps[k - 1].slice(), { how: {} }), leave = (i, s) => { now[i] = null; now.how[i] = s; };
    now.forEach((p, i) => { if (p && deep(i, p) === k && fits(i, p, d)) leave(i, d); });
    for (;;) {
      const moving = new Set(now.flatMap((p, i) => p && deep(i, p) === k ? [i] : [])), far = []; let jam = false;
      for (const i of moving) { // grows while it is read: a pushed stone pushes the next
        const to = on(i, [now[i][0] + vx, now[i][1] + vy]);
        if (to.some(([x, y]) => x < 0 || y < 0 || x > 4 || y > 5)) { if (fits(i, now[i], d ^ 1)) far.push(i); else jam = true; continue; }
        now.forEach((p, j) => { if (p && on(j, p).some(q => to.some(t => t[0] === q[0] && t[1] === q[1]))) moving.add(j); });
      }
      if (far.length) { far.forEach(i => leave(i, d ^ 1)); continue; }
      if (jam) return steps;
      moving.forEach(i => { now[i] = [now[i][0] + vx, now[i][1] + vy]; });
      break;
    }
    steps.push(now);
  }
  return steps;
}
// img/rakestone/sheet.webp, 120 px to a cell: x, y, width, height and the anchor in it
const art = { '8B': [0, 0, 240, 240, 0, 0], '9B': [243, 0, 240, 240, 0, 0], '8C': [486, 0, 240, 240, 0, 0], '2A': [729, 0, 120, 240, 0, 0], '2B': [852, 0, 120, 240, 0, 0], '2C': [0, 243, 120, 240, 0, 0], '3A': [123, 243, 360, 120, 0, 0], '3C': [486, 243, 360, 120, 0, 0], '1B': [0, 486, 240, 120, 0, 0], '1A': [243, 486, 240, 120, 0, 0], '0B': [486, 486, 120, 120, 0, 0], '0A': [609, 486, 120, 120, 0, 0], k0: [732, 486, 116, 116, 86.7, 86.7], k1: [851, 486, 116, 116, 28.9, 86.7], k3: [0, 609, 116, 116, 28.9, 28.9], wb: [119, 609, 127, 76, 63.3, 72.6], wm: [249, 609, 24, 76, 0, 72.6], wl: [276, 609, 16, 76, 0, 72.6], wr: [295, 609, 16, 76, 15.6, 72.6], oA30: [314, 609, 360, 75, 0, 67.2], oB31: [0, 728, 360, 75, 0, 67.2], oB30: [363, 728, 360, 75, 0, 67.2], oC30: [0, 806, 360, 75, 0, 67.2], oA31: [363, 806, 360, 75, 0, 67.2], oA20: [726, 806, 240, 75, 0, 67.2], oB21: [0, 884, 240, 75, 0, 67.2], oC21: [243, 884, 240, 75, 0, 67.2], oB20: [486, 884, 240, 75, 0, 67.2], oA21: [729, 884, 240, 75, 0, 67.2], oC20: [0, 962, 240, 75, 0, 67.2], g8: [243, 962, 74, 74, 6.6, 6.6], g9: [320, 962, 74, 74, 6.6, 6.6], g2: [397, 962, 45, 74, 6.6, 6.6], c0: [445, 962, 129, 58, 64.4, 19.3], c1: [577, 962, 129, 58, 64.4, 19.3], g3: [709, 962, 105, 45, 6.6, 6.6], g1: [817, 962, 74, 45, 6.6, 6.6], g0: [894, 962, 45, 45, 6.6, 6.6], sA: [942, 962, 44, 44, 21.6, 21.6], sB: [0, 1040, 44, 44, 21.6, 21.6], sC: [47, 1040, 44, 44, 21.6, 21.6], br: [94, 1040, 127, 43, 63.3, 37.5], sh: [224, 1040, 24, 36, 0, 0], dA0: [251, 1040, 32, 32, 15.6, 15.6], dA1: [286, 1040, 32, 32, 15.6, 15.6], dB0: [321, 1040, 32, 32, 15.6, 15.6], dB1: [356, 1040, 32, 32, 15.6, 15.6], dC0: [391, 1040, 32, 32, 15.6, 15.6], dC1: [426, 1040, 32, 32, 15.6, 15.6], r1: [461, 1040, 65, 27, 32.2, 9.6], r2: [529, 1040, 49, 27, 24.4, 9.6], p3: [581, 1040, 54, 24, 26.7, 0], p2: [638, 1040, 40, 24, 20, 0], p1: [681, 1040, 32, 24, 15.6, 0], e0: [716, 1040, 24, 23, 0, 19.3], e1: [743, 1040, 24, 23, 0, 19.3], dA2: [770, 1040, 20, 20, 10, 10], dB2: [793, 1040, 20, 20, 10, 10], dC2: [816, 1040, 20, 20, 10, 10], dA3: [839, 1040, 12, 12, 5.6, 5.6], dB3: [854, 1040, 12, 12, 5.6, 5.6], dC3: [869, 1040, 12, 12, 5.6, 5.6] };
$$('.pit').forEach(pit => {
  const list = pit.dataset.levels.split(' ').map(Number), cv = document.createElement('canvas'), g = cv.getContext('2d'), names = ['Top', 'Bottom', 'Left', 'Right'];
  pit.append(cv); names.forEach((n, s) => add(pit, `<button type="button" class="w${s}" data-s="${s}" aria-label="${n} wall: pull it in one cell"></button>`));
  const pics = {}, K = .57, M = 1, wall = s => ({ n: s < 2 ? 5 : 6, m: [[1, 0, 0, 1, 0, 0], [1, 0, 0, -1, 0, 6], [0, 1, 1, 0, 0, 0], [0, 1, -1, 0, 5, 0]][s] });
  let u = 0, turn = 0, L, stand, cur = null, back = [], jobs = [], bits = [], rake = [], tween = null, raf = 0, born = 0, hands = 0, seen = false, floor, letGo;
  const now = () => performance.now(), nap = ms => new Promise(r => setTimeout(r, still ? 0 : ms));

  /* drawing, in cells */
  const home = () => g.setTransform(u, 0, 0, u, M * u, M * u), local = s => { home(); g.transform(...wall(s).m); };
  const spr = (n, x = 0, y = 0, o = {}) => { const [sx, sy, w, h, ax, ay] = art[n], q = (o.b ?? 1) / (n[0] === 'g' ? 30 : 120); g.globalAlpha = o.a ?? 1; g.drawImage(pics.sheet, sx, sy, w, h, x - ax * q, y - ay * q, w * q, h * q); g.globalAlpha = 1; };
  const along = (n, x0, x1, y) => { const [sx, sy, , h, , ay] = art[n]; g.drawImage(pics.sheet, sx + 6, sy, 12, h, x0, y - ay / 120, x1 - x0, h / 120); };
  const tube = (n, x, y0, y1) => { const [sx, sy, w, , ax] = art[n]; if (y1 > y0) g.drawImage(pics.sheet, sx, sy + 6, w, 12, x - ax / 120, y0, w / 120, y1 - y0); };
  const shade = (x, y, w, h, a) => { const [sx, sy, , sh] = art.sh; g.save(); g.translate(x, y); if (h < 0) g.scale(1, -1); g.globalAlpha = a; g.drawImage(pics.sheet, sx + 6, sy, 12, sh, 0, 0, w, Math.abs(h)); g.restore(); };
  function ground() { // once per size: shadow, bed and gravel
    floor = document.createElement('canvas'); floor.width = cv.width; floor.height = cv.height; const top = g, f = floor.getContext('2d');
    f.setTransform(u, 0, 0, u, M * u, M * u);
    for (const [b, y] of [[.1, .05], [.24, .13]]) { f.shadowColor = 'rgba(58,66,40,.34)'; f.shadowBlur = b * u; f.shadowOffsetY = y * u; f.fillStyle = '#1e1e1c'; f.beginPath(); f.roundRect(-.7, -.7, 6.4, 7.4, .5); f.fill(); }
    f.shadowColor = 'transparent'; for (const y of [0, 3]) { f.drawImage(pics.gravel, 0, y, 3, 3); f.drawImage(pics.gravel, 0, 0, 216, 324, 3, y, 2, 3); }
  }
  function drawWall(s, z) {
    const { n } = wall(s), t = s % 2; local(s); g.translate(0, z);
    shade(0, 0, n, t ? .07 : .17, t ? .4 : .55); along('wm', .12, n - .12, 0); spr('wl'); spr('wr', n);
    if (z) for (const x of posts(n)) spr('wb', x);
    for (const o of L.gates) if (o.s === s) { local(s); g.translate(0, z); spr(`o${o.c}${o.n}${t}`, o.a); const [vx, vy] = push[s], [, , , , X, Y] = wall(s).m; home(); for (let k = 0; k < o.n; k++) { const q = o.a + k + .5, y = z - .325; spr('s' + o.c, X + (vx ? 0 : q) + vx * y, Y + (vx ? q : 0) + vy * y); } }
  }
  const posts = n => { const c = Math.round(n / 1.5); return Array.from({ length: c }, (_, k) => (k + .5) * n / c); };
  function drawBehind(s, z) { // the raked dark behind a wall that is in, and the pistons that hold it
    const { n } = wall(s); local(s); g.save(); g.beginPath(); g.rect(0, -K, n, z); g.clip();
    g.save(); g.transform(0, 1, 1, 0, 0, 0); for (let x = 0; x < n; x += 3) for (let y = -3; y < 6; y += 3) g.drawImage(pics.dark, y, x, 3, 3); g.restore();
    shade(0, -K, n, Math.min(z, 2.2), .72); shade(0, z - K, n, -.42, .75);
    for (const b of bits) if (b.s === s) { const q = Math.min(1, (now() - b.t) / 420), y = Math.min(b.y + b.dy * (1 - (1 - q) ** 3), z - K - .08); if (q > 0) { g.save(); g.translate(b.x + b.dx * q, y); g.rotate(b.r * (1 + q)); spr(b.n, 0, 0, { b: b.b }); g.restore(); } }
    const l = z - .56, e1 = Math.max(.3 * l, Math.min(l, .16)), e2 = Math.max(.6 * l, Math.min(l, .3)), rim = -K + .3;
    for (const x of posts(n)) {
      if (l > 0) { const end = z - K - .12; tube('p1', x, -K, end); tube('p2', x, -K, rim + e2); tube('p3', x, -K, rim + e1); spr('r2', x, rim + e2 - .065); spr('r1', x, rim + e1 - .065); shade(x - .21, rim - .05, .42, .05 + Math.min(.15, e1), .92); }
      spr('br', x, z - K);
    }
    g.restore();
  }
  function draw() {
    if (!u || !pics.sheet) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(floor, 0, 0); home();
    rake.forEach((v, c) => { if (!v) return; const x = c % 5, y = c / 5 | 0; g.save(); if (v === 1) g.transform(0, 1, 1, 0, 0, 0); const [a, b] = v === 1 ? [y, x] : [x, y]; g.drawImage(pics.raked, a % 3 * 120, b % 3 * 120, 120, 120, a, b, 1.01, 1.01); g.restore(); });
    const z = [0, 1, 2, 3].map(s => cur?.side === s ? cur.z : back[s] ? back[s].z : 0), seenAt = [];
    stand.forEach((p, i) => {
      if (!cur) { if (p) seenAt.push([i, p]); return; }
      const k = Math.min(Math.floor(cur.z), cur.steps.length - 1), f = cur.z - k, a = cur.steps[k], b = cur.steps[k + 1] ?? a, [vx, vy] = push[cur.side];
      if (!a[i] || !cur.steps[cur.count][i]) return;
      const go = b[i] ? b[i][0] !== a[i][0] || b[i][1] !== a[i][1] : b.how[i] !== cur.side; seenAt.push([i, go ? [a[i][0] + vx * f, a[i][1] + vy * f] : a[i]]);
    });
    g.save(); g.beginPath(); g.rect(-.05, -.05, 5.1, 6.1); g.clip();
    for (const j of jobs) { const q = Math.min(1, (now() - j.t) / j.ms), [vx, vy] = push[j.side], m = j.from + (j.len + .1 - j.from) * q; seenAt.unshift([j.i, [j.p[0] - vx * m, j.p[1] - vy * m]]); }
    const up = still ? 1 : Math.min(1, (now() - born) / 360); // a new board fades in
    for (const [i, p] of seenAt) spr('g' + L.stones[i].art[0], ...p, { a: .8 * up });
    for (const [i, p] of seenAt) spr(L.stones[i].art, ...p, { a: up });
    g.restore();
    z.forEach((d, s) => d > .01 && drawBehind(s, d));
    home(); for (const [n, x, y] of [['k0', 0, 0], ['k1', 5, 0], ['k3', 5, 6]]) spr(n, x, y); g.save(); g.transform(0, 1, 1, 0, 0, 6); spr('k1'); g.restore();
    for (let s = 0; s < 4; s++) { const { n } = wall(s); local(s); along('e' + s % 2, .23, n - .23, -K); if (z[s] > .01) for (const x of posts(n)) spr('c' + s % 2, x, -K, { a: Math.min(1, z[s] / .12) }); }
    z.forEach((d, s) => drawWall(s, d));
    for (const b of bits) if (b.s < 0) { const q = (now() - b.t) / 520; if (q > 0 && q < 1) { home(); g.translate(b.x + b.dx * q, b.y + b.dy * q); g.rotate(b.r * q); spr(b.n, 0, 0, { b: b.b, a: 1 - q * q }); } }
  }
  function frame() {
    raf = 0; const t = now();
    if (tween) { const q = Math.min(1, (t - tween.t) / tween.ms), w = tween; if (q === 1) tween = null; deepen(w.from + (w.to - w.from) * q * q * (3 - 2 * q), true); if (q === 1) w.done(); }
    back.forEach((b, s) => { if (!b) return; const q = Math.min(1, (t - b.t) / b.ms); b.z = b.from * (1 - q * q * (3 - 2 * q)); if (q === 1) { delete back[s]; bits = bits.filter(x => x.s !== s); } });
    jobs = jobs.filter(j => t < j.t + j.ms); bits = bits.filter(b => b.s >= 0 || t < b.t + 520);
    draw(); if (tween || jobs.length || back.some(Boolean) || t < born + 400 || bits.some(b => t < b.t + 520)) kick();
  }
  const kick = () => { raf ||= requestAnimationFrame(frame); };

  /* one pull */
  const at = (i, p) => L.stones[i].cells.map(([a, b]) => [p[0] + a, p[1] + b]);
  function deepen(z, home) { // the wall is z cells in; a cell counts from its half, and what has been pushed stays pushed
    if (!cur) return;
    cur.z = Math.max(0, Math.min(cur.steps.length - 1, cur.count && !home ? Math.max(cur.z, z) : z));
    while (cur.count < Math.round(cur.z)) {
      const old = cur.steps[cur.count++], step = cur.steps[cur.count], s = cur.side;
      for (let c = 0; c < 30; c++) if ([(c / 5 | 0) + 1, 6 - (c / 5 | 0), c % 5 + 1, 5 - c % 5][s] <= cur.count) rake[c] = s < 2 ? 1 : 2;
      for (const [i, side] of Object.entries(step.how)) {
        const v = push[side], own = at(i, old[i]), axis = v[0] ? 0 : 1, len = Math.max(...own.map(q => q[axis])) - Math.min(...own.map(q => q[axis])) + 1, far = side !== s, t = now(), ms = still ? 0 : 130 + 190 * len;
        if (still) continue;
        jobs.push({ i, p: old[i], side, from: far ? .5 : 0, len, t, ms });
        const r = Math.random, rows = own.map(q => q[1 - axis]), mouth = [0, 6, 0, 5][side];
        for (let k = 0; k < 9 * own.length; k++) { const x = rows[k % rows.length] + .15 + r() * .7, n = `d${L.stones[i].c}${k % 4}`, T = t + 60 + r() * ms * .8;
          bits.push(far ? { s: -1, n, t: T, r: 4, b: .9, x: axis ? x : mouth, y: axis ? mouth : x, dx: axis ? (r() - .5) * .8 : -v[0] * (.5 + r() * .5), dy: axis ? -v[1] * (.5 + r() * .5) : (r() - .5) * .8 } : { s, n, t: T, r: r() * 3, b: 1, x, y: cur.count - K, dx: (r() - .5) * .5, dy: -.15 - r() * 1.1 }); }
      }
    }
    kick();
  }
  function begin(side) { finish(); delete back[side]; bits = bits.filter(b => b.s !== side); cur = { side, z: 0, count: 0, goal: 0, steps: pullSteps(L, stand, side) }; }
  function finish() { // the wall goes home, the stones stay
    clearTimeout(letGo); tween = null; if (!cur) return;
    const c = cur; cur = null; stand = c.steps[c.count]; if (c.z > .01) back[c.side] = { from: c.z, z: c.z, t: now(), ms: still ? 1 : 170 + 22 * c.z }; kick();
    const left = stand.filter(Boolean).length; pit.dispatchEvent(new CustomEvent('pulled', { detail: left })); if (!left) { const id = turn; setTimeout(() => { if (id === turn && !cur) deal(turn + 1); }, still ? 0 : 1300); }
  }
  const glide = (to, ms) => new Promise(done => { if (still) { deepen(to); return done(); } tween = { from: cur.z, to: Math.min(to, cur.steps.length - 1), ms, t: now(), done }; kick(); });
  const crushed = () => nap(Math.max(0, ...jobs.map(j => j.t + j.ms - now())));
  async function release() { const c = cur; if (!c) return; await glide(c.count, 70); await crushed(); if (cur === c) finish(); }
  function deal(i) {
    clearTimeout(letGo); turn = i; L = pitLevels[list[i % list.length] - 1]; stand = L.stones.map(s => s.at); cur = tween = null; back = []; jobs = []; bits = []; rake = []; born = now(); kick();
    pit.dispatchEvent(new CustomEvent('dealt', { detail: i % list.length }));
  }

  /* hands */
  $$('button', pit).forEach(b => b.addEventListener('click', e => {
    if (dragged && e.detail) return; const s = +b.dataset.s; hands = Date.now(); clearTimeout(letGo);
    if (cur?.side !== s) begin(s); cur.goal = Math.min(cur.goal + 1, cur.steps.length - 1); glide(cur.goal, 240); letGo = setTimeout(release, 1100);
  }));
  let from = null, dragged = false;
  pit.addEventListener('pointerdown', e => { if (e.button) return; from = { x: e.clientX, y: e.clientY, id: e.pointerId, side: -1, scroll: e.pointerType === 'touch' && !e.target.matches('.w0, .w1') }; dragged = false; });
  pit.addEventListener('pointermove', e => {
    if (from?.id !== e.pointerId) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; hands = Date.now();
    if (from.side < 0) { if (Math.hypot(dx, dy) < 8) return; if (from.scroll && Math.abs(dy) > Math.abs(dx)) { from = null; return; } from.side = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 2 : 3 : dy > 0 ? 0 : 1; dragged = true; pit.setPointerCapture(e.pointerId); begin(from.side); }
    if (cur?.side === from.side) { const [vx, vy] = push[from.side]; tween = null; deepen((dx * vx + dy * vy - 8) / (cv.clientWidth / 7)); }
  });
  for (const n of ['pointerup', 'pointercancel']) pit.addEventListener(n, e => { if (from?.id !== e.pointerId) return; if (from.side >= 0) release(); from = null; });

  pit.addEventListener('deal', e => { hands = 0; deal(e.detail); });
  deal(0);
  // whole pixels to a cell, so that no seam shows between tiles
  new ResizeObserver(() => { const w = 7 * Math.round(cv.clientWidth * Math.min(devicePixelRatio, 2.5) / 7); if (!w) return; cv.width = w; cv.height = Math.round(w * 8 / 7); u = w / 7; if (pics.sheet) ground(); draw(); }).observe(cv);
  (async () => {
    await Promise.all(['sheet', 'gravel', 'raked', 'dark'].map(async n => { const i = new Image(); i.src = `${base}img/rakestone/${n}.webp`; await i.decode(); pics['_' + n] = i; }));
    for (const n of ['gravel', 'raked', 'dark', 'sheet']) pics[n] = pics['_' + n]; if (u) ground();
    if (still) { const [s, n] = pit.dataset.still.split(' ').map(Number); begin(s); deepen(n); cur.goal = n; }
    draw(); if (!still) play();
  })();
  // plays by itself; steps back for nine seconds whenever someone touches the board
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe(pit);
  async function play() {
    const free = id => seen && turn === id && Date.now() - hands > 9000;
    for (let fresh = true; ; fresh = false) {
      while (!free(turn)) { await nap(400); fresh = false; }
      if (!fresh && stand.some((p, i) => p !== L.stones[i].at)) deal(turn);
      const id = turn; await nap(1000);
      for (const [s, n] of L.way) { if (!free(id)) break; begin(s); const c = cur; await glide(n, 260 + 330 * n); if (cur !== c) break; await nap(160); await release(); await nap(720); }
      if (free(id)) await nap(1500);
    }
  }
});
})();
