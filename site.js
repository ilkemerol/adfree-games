// Small pieces of play shared by the home page and the game pages. Pages with their own piece use window.play.
(() => {
const base = document.currentScript.src.replace(/site\.js.*$/, '');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const add = (parent, html) => { parent.insertAdjacentHTML('beforeend', html); return parent.lastElementChild; };
const go = (el, frames, ms, o = {}) => el.animate(frames, { duration: ms, fill: 'both', easing: 'cubic-bezier(.3,.7,.3,1)', ...o }).finished;
const at = (dx, dy, more = '') => ({ transform: `translate3d(${dx}px,${dy}px,0) ${more}` });

// Runs script(rest) in a loop while the element is on screen; a tap ends the current rest at once.
function stage(el, script) {
  if (still) { el.disabled = true; return; }
  let seen = false, wake, tap;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && wake) { wake(); wake = null; } }, { threshold: .4 }).observe(el);
  const visible = () => seen ? 0 : new Promise(r => wake = r);
  const rest = async ms => { await new Promise(r => { const t = setTimeout(r, ms); tap = () => { clearTimeout(t); r(); }; }); tap = null; await visible(); };
  el.addEventListener('click', () => tap && tap());
  (async () => { await visible(); for (;;) await script(rest); })();
}

// Two taps make a pair: shared by the nails and the notebook words.
function pairs(items, match, join) {
  let first = null;
  items.forEach(b => b.addEventListener('click', () => {
    if (b.classList.contains('done')) return;
    if (first === b) { b.ariaPressed = 'false'; first = null; return; }
    if (!first) { first = b; b.ariaPressed = 'true'; return; }
    const a = first; first = null; a.ariaPressed = 'false';
    if (match(a, b)) join(a, b);
    else if (!still) [a, b].forEach(n => n.animate([0, -6, 6, -4, 4, 0].map(x => ({ translate: `${x}px 0` })), 320));
  }));
}

window.play = { base, still, $, $$, add, go, at, stage, pairs };

/* ---------- Tensile ---------- */
const nail = (board, [x, y], i, tag = 'button') => add(board, `<${tag} ${tag === 'button' ? 'type="button" aria-pressed="false"' : ''} class="nail" style="--x:${x};--y:${y};--img:url(${base}img/tensile/nail-${i % 5}.webp);--shade:url(${base}img/tensile/shade-${i % 5}.webp)"><i></i><b></b></${tag}>`);
// A rope between two nails, tied under the heads, laid out from where the nails are now. Always from left to right, so its light comes from above.
const NECK = .615;
function rope(box, a, b, grow) {
  const back = b.offsetLeft < a.offsetLeft, [p, q] = back ? [b, a] : [a, b], n = a.offsetWidth, dx = q.offsetLeft - p.offsetLeft, dy = q.offsetTop - p.offsetTop;
  const at = `left:${p.offsetLeft + n / 2}px;top:${p.offsetTop + n * (NECK - .17)}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)`;
  const cast = add(box, `<div class="cast" style="${at}"></div>`), el = add(box, `<div class="rope" style="${at}"><span><s></s></span></div>`);
  if (grow && !still) {
    go($('s', el), [{ transform: `translateX(${back ? 100 : -100}%)` }, { transform: 'none' }], 420, { easing: 'cubic-bezier(.5,0,.2,1)' });
    go(cast, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], 460);
    $$('i,b', b).forEach(e => go(e, [{ scale: 1 }, { scale: 1, offset: .6 }, { scale: 1.14 }, { scale: 1 }], 620));
  }
}
Object.assign(window.play, { nail, rope, NECK });
// In every round the pairs stand in order: 1st with 2nd, 3rd with 4th, and so on.
const rounds = [
  { say: 'Adds to', goal: 19, n: [18, 1, 9, 10, 15, 4, 6, 13], ok: (a, b) => a + b === 19 },
  { say: 'Multiplies to', goal: 24, n: [2, 12, 3, 8, 24, 1, 4, 6], ok: (a, b) => a * b === 24 },
  { say: 'Differs by', goal: 26, n: [42, 68, 31, 5, 80, 54, 15, 41], ok: (a, b) => Math.abs(a - b) === 26 },
  { say: 'Divides to', goal: 3, n: [39, 13, 24, 8, 27, 9, 54, 18], ok: (a, b) => a === 3 * b || b === 3 * a },
  { say: 'x + 2y =', goal: 30, n: [18, 6, 26, 2, 4, 13, 8, 11], ok: (a, b) => a + 2 * b === 30 },
];
$$('.board').forEach(board => {
  const spots = [[12, 34], [44, 26], [78, 30], [90, 60], [10, 64], [54, 50], [24, 93], [71, 83]];
  const count = +board.dataset.rounds || 2, ropes = $('.ropes', board), plate = $('.plate span', board);
  let round, joined = [], hands = 0, turn = 0, wait = 0;
  const nails = spots.map((p, i) => nail(board, p, i)), val = b => +b.dataset.v;
  function join(a, b, grow = true) {
    if (a.classList.contains('done') || b.classList.contains('done')) return;
    joined.push([a, b]); rope(ropes, a, b, grow);
    [a, b].forEach(n => { n.classList.add('done'); n.ariaPressed = 'false'; n.ariaLabel = `Nail ${val(n)}, joined`; });
    if (joined.length === 4 && grow && !still) setTimeout(() => $$('.rope', ropes).forEach((r, i) => $('span', r).animate([0, 5, -4, 2, 0].map(y => ({ translate: `0 ${y}px` })), { duration: 420, delay: i * 110 })), 600);
  }
  function deal(i) {
    turn = i % count; round = rounds[turn]; joined = []; wait = 0; ropes.textContent = '';
    plate.innerHTML = `${round.say} <b>${round.goal}</b>`;
    nails.forEach((n, k) => { n.dataset.v = round.n[k]; $('b', n).textContent = round.n[k]; n.classList.remove('done'); n.ariaPressed = 'false'; n.ariaLabel = `Nail ${round.n[k]}`; });
    join(nails[0], nails[1], false);
    if (still) [2, 4, 6].forEach(i => join(nails[i], nails[i + 1], false));
    board.dispatchEvent(new CustomEvent('dealt', { detail: turn }));
  }
  board.addEventListener('deal', e => { hands = 0; deal(e.detail); });
  deal(0);
  pairs(nails, (a, b) => round.ok(val(a), val(b)), join);
  board.addEventListener('click', () => { hands = Date.now(); });
  new ResizeObserver(() => { ropes.textContent = ''; joined.forEach(([a, b]) => rope(ropes, a, b, false)); }).observe(board);
  if (still) return;
  // plays by itself; steps back for eight seconds whenever someone touches the board
  let seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe(board);
  setInterval(() => {
    if (!seen || Date.now() - hands < 8000 || ++wait < (joined.length === 4 ? 6 : 2)) return;
    wait = 0;
    if (joined.length === 4) return deal(turn + 1);
    const i = [4, 2, 6].find(k => !nails[k].classList.contains('done'));
    join(nails[i], nails[i + 1]);
  }, 900);
});

/* ---------- Tidefill ---------- */
$$('.pool').forEach(pool => {
  const X = [17.7, 47.7, 77.6], Y = [21 + 9, 48 + 9], u = () => pool.clientWidth / 100;
  const sets = pool.dataset.sets.split(' ').map(s => s.split(','));
  const src = n => `${base}img/tidefill/sea-${n}.webp`, img = (c, s, z = '') => `<img class="${c}" src="${s}" alt="" loading="lazy" style="z-index:${z}">`;
  let html = img('next', `${base}img/tidefill/plinth.webp`, 0);
  [1, 5].forEach((t, r) => {
    html += img(`tray r${r}`, `${base}img/tidefill/tray-${t}-back.webp`, r * 5 + 1);
    X.forEach(x => { html += `<span class="water" style="z-index:${r * 5 + 2};left:${x - 12}cqw;top:${Y[r] - 5.9}cqw"></span><span class="skin" style="z-index:${r * 5 + 4};left:${x - 12}cqw;top:${Y[r] + 1.3}cqw"></span><span class="ring" style="z-index:${r * 5 + 4};left:${x - 10}cqw;top:${Y[r] - 4.2}cqw"></span>`; });
    html += img(`tray r${r}`, `${base}img/tidefill/tray-${t}-front.webp`, r * 5 + 5);
  });
  pool.innerHTML = html;
  const item = (x, y, z) => { const el = add(pool, img('it', src(sets[0][0]))); el.style.cssText = `left:${x - 9.25}cqw;top:${y - 11.5}cqw;z-index:${z}`; return el; };
  const A = [item(X[0], Y[0], 3), item(X[1], Y[0], 3)], B = [item(X[0], Y[1], 8), item(X[1], Y[1], 8), item(X[2], Y[1], 8)], N = item(83.5, 13, 1);
  const rings = $$('.ring', pool), drops = Array.from({ length: 12 }, () => add(pool, '<span class="drop" style="z-index:20"></span>'));
  const lay = ([main, other]) => { [A[0], A[1], B[1]].forEach(e => e.src = src(main)); [B[0], B[2], N].forEach(e => e.src = src(other)); };
  lay(sets[0]);
  const show = pool.dataset.show; // a still picture of one moment, for the steps
  if (show) {
    const put = (el, x, y, z) => { el.style.left = `${X[x] - 9.25}cqw`; el.style.top = `${Y[y] - 11.5}cqw`; el.style.zIndex = z; };
    if (show === 'lift') { B[1].style.transform = 'translate(15cqw,-20cqw) rotate(-8deg) scale(1.24)'; B[1].style.filter = 'drop-shadow(0 3cqw 1.6cqw rgba(20,30,30,.45))'; B[1].style.zIndex = 12; }
    if (show === 'tide') { put(B[1], 2, 0, 3); put(N, 1, 1, 8); }
    if (show === 'clear') { [...A, ...B, N].forEach(e => e.remove()); rings.forEach(r => { r.style.opacity = .85; r.style.transform = 'scale(.8)'; }); drops.forEach((d, i) => { d.style.cssText += `left:${X[i % 3] - 6 + i * 5 % 11}cqw;top:${Y[i % 2] - 8 - i * 5 % 7}cqw;opacity:1;scale:${.6 + i % 4 * .22}`; }); }
    return;
  }
  let k = 0;
  stage(pool, async rest => {
    await rest(1500);
    const q = u();
    // lift one, carry it to the open well
    B[1].style.zIndex = 15; const dx = (X[2] - X[1]) * q, dy = (Y[0] - Y[1]) * q;
    await go(B[1], [at(0, 0), at(0, -6 * q, 'scale(1.14) rotate(-6deg)')], 340);
    await go(B[1], [at(0, -6 * q, 'scale(1.14) rotate(-6deg)'), at(dx * .6, dy - 9 * q, 'scale(1.16) rotate(8deg)'), at(dx, dy, 'scale(1)')], 620);
    B[1].style.zIndex = 3;
    // the tide answers with the next one
    N.style.zIndex = 15; const nx = (X[1] - 83.5) * q, ny = (Y[1] - 13) * q;
    await go(N, [at(0, 0), at(nx * .45, -5 * q, 'rotate(-14deg) scale(1.08)'), at(nx, ny, 'scale(1)')], 760);
    N.style.zIndex = 8;
    await rest(260);
    // both rows are full: water takes them
    drops.forEach((d, i) => { const r = i % 2, x = X[i % 3], s = (i * 37 % 11 - 5) / 5; d.style.left = `${x - 1.2}cqw`; d.style.top = `${Y[r]}cqw`; go(d, [{ ...at(0, 0, 'scale(.4)'), opacity: 0 }, { ...at(s * 7 * q, -(9 + i % 4 * 2.5) * q, 'scale(1.1)'), opacity: 1, offset: .45 }, { ...at(s * 11 * q, 2 * q, 'scale(.7)'), opacity: 0 }], 900, { delay: i * 26, easing: 'ease-out' }); });
    rings.forEach((r, i) => go(r, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(1.05)', opacity: 0 }], 900, { delay: i % 3 * 90 }));
    const all = [[A[0], 0, 0], [A[1], 0, 0], [B[0], 0, 0], [B[2], 0, 0], [B[1], dx, dy], [N, nx, ny]];
    await Promise.all(all.map(([e, x, y], i) => go(e, [{ ...at(x, y, 'scale(1)'), opacity: 1 }, { ...at(x, y - 3 * q, 'scale(1.1)'), opacity: 1, offset: .3 }, { ...at(x, y + 3 * q, 'scale(.5)'), opacity: 0 }], 620, { delay: i % 3 * 90 })));
    await rest(900);
    k = (k + 1) % sets.length; lay(sets[k]); B[1].style.zIndex = 8; N.style.zIndex = 1;
    await Promise.all(all.map(([e], i) => go(e, [{ ...at(0, -9 * q, 'scale(.8)'), opacity: 0 }, { ...at(0, 0, 'scale(1)'), opacity: 1 }], 480, { delay: i * 90 })));
  });
});

/* ---------- Snugdock ---------- */
const slotY = [38, 51, 63.9, 76.9]; // the four compartments of a shuttle, top to bottom, in % of its height
const crystal = (c, y, x = 40.5) => `<img class="gem" src="${base}img/snugdock/crystal-${c}.webp" alt="" style="top:${y}%;left:${x}%" loading="lazy">`;
const ship = (bay, x, c, full, shut = true) => add(bay, `<span class="ship" style="--x:${x}"><span class="shade"></span><span class="flame"></span><img src="${base}img/snugdock/ship-${c}.webp" alt="" loading="lazy">${slotY.map((y, i) => i >= 4 - full ? crystal(c, y) : '').join('')}${shut ? `<img class="shut" src="${base}img/snugdock/ship-${c}-shut.webp" alt="" style="opacity:0" loading="lazy">` : ''}</span>`);
const pod = (bay, x, c, n) => add(bay, `<span class="pod" style="--x:${x}"><img src="${base}img/snugdock/pod-back.webp" alt="" loading="lazy">${Array.from({ length: n }, (_, i) => crystal(c, 63, 39.5 + (i - (n - 1) / 2) * (n > 2 ? 24 : 25))).join('')}<img src="${base}img/snugdock/pod-front.webp" alt="" loading="lazy"></span>`);
// The whole cluster of a pod drops into the lowest free compartments of a shuttle.
async function load(box, to, free) {
  const s = to.getBoundingClientRect(), pt = to.offsetWidth / 66, gems = $$('.gem', box);
  await Promise.all(gems.map((g, i) => {
    const r = g.getBoundingClientRect(), size = s.width * .195 / r.width;
    const tx = s.left + s.width / 2 - (r.left + r.width / 2), ty = s.top + s.height * slotY[free - 1 - i] / 100 - (r.top + r.height / 2);
    return go(g, [at(0, 0), at(tx * .5, -5 * pt), at(tx, ty * .35), at(tx, ty, `scale(${size})`)], 780, { delay: i * 130, easing: 'cubic-bezier(.5,.1,.5,1)' });
  }));
}
// Doors shut, flame, and out through the window.
async function launch(it, drift = 34) {
  const pt = it.offsetWidth / 66;
  await go($('.shut', it), [{ opacity: 0 }, { opacity: 1 }], 220);
  go($('.shade', it), [{ opacity: 1 }, { opacity: 0 }], 700, { delay: 300 });
  go($('.flame', it), [{ opacity: 0, transform: 'scaleY(.2)' }, { opacity: 1, transform: 'scaleY(.7)' }, { opacity: 1, transform: 'scaleY(1.15)' }], 700);
  await go(it, [at(0, 0), at(-.8 * pt, 0), at(.8 * pt, 0), at(-.6 * pt, 0), at(0, -1 * pt)], 460, { easing: 'linear' });
  await go(it, [{ ...at(0, -1 * pt, 'scale(1)'), opacity: 1 }, { ...at(0, -44 * pt, 'scale(.8)'), opacity: 1, offset: .45 }, { ...at(drift * pt, -118 * pt, 'scale(.13) rotate(14deg)'), opacity: 1, offset: .94 }, { ...at(drift * 1.06 * pt, -122 * pt, 'scale(.1) rotate(14deg)'), opacity: 0 }], 1900, { easing: 'cubic-bezier(.5,0,.5,1)' });
}
Object.assign(window.play, { ship, pod, load, launch, crystal, slotY });
$$('button.bay').forEach(bay => {
  const kinds = ['blue', 'green'];
  ship(bay, -82, 'red', 1, false); ship(bay, 82, 'purple', 3, false);
  let k = 0, mid = ship(bay, 0, kinds[0], 2);
  pod(bay, -74, 'purple', 3); pod(bay, 74, 'red', 2); let box = pod(bay, 0, 'blue', 2);
  stage(bay, async rest => {
    await rest(1300);
    await load(box, mid, 2);
    setTimeout(() => $$('.gem', box).forEach(g => g.style.visibility = 'hidden'), 220);
    await launch(mid);
    mid.remove(); box.remove(); k = 1 - k;
    mid = ship(bay, 0, kinds[k], 2); box = pod(bay, 0, kinds[k], 2);
    const pt = mid.offsetWidth / 66;
    go(box, [{ ...at(0, -80 * pt), opacity: 1 }, { ...at(0, 0), opacity: 1 }], 700);
    await go(mid, [{ ...at(0, -52 * pt, 'scale(.3)'), opacity: 0 }, { ...at(0, -44 * pt, 'scale(.42)'), opacity: 1, offset: .16 }, { ...at(0, 0), opacity: 1 }], 1100);
    await rest(1400);
  });
});
// The hatch opens with the scroll. Without script or motion it simply stands open.
$$('.hangar').forEach(h => {
  const hatch = $('.hatch', h); if (still || !hatch) return;
  let on = false, queued = false;
  const draw = () => { queued = false; const r = h.getBoundingClientRect(), v = innerHeight, p = Math.min(1, Math.max(0, (v * .62 - r.top) / (v * .62))); hatch.style.setProperty('--open', (p * p * (3 - 2 * p)).toFixed(4)); };
  addEventListener('scroll', () => { if (on && !queued) { queued = true; requestAnimationFrame(draw); } }, { passive: true });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; draw(); }, { rootMargin: '20%' }).observe(h);
});

/* ---------- Rakestone ---------- */
// The board has its own file and pictures: they come when it is near the screen.
if ($('.pit')) { const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; near.disconnect(); document.body.append(Object.assign(document.createElement('script'), { src: `${base}rakestone/board.js` })); }, { rootMargin: '700px' }); near.observe($('.pit')); }

/* ---------- Lumiset ---------- */
// The colour each object and each category throws on its glass, as in the game.
const light = { candle: '255 229 144', lantern: '255 174 229', firefly: '255 216 122', arcticfox: '171 224 255', penguin: '255 157 131', polarbear: '166 199 255', glow: '255 194 77', polar: '94 184 255' };
const glass = (table, tag, name, file, [x, y, r], z) => add(table, `<${tag} ${tag === 'button' ? 'type="button" aria-pressed="false"' : ''} class="gc" style="--c:${light[file]};--x:${x};--y:${y};--r:${r};z-index:${z}"><b>${name}</b><img src="${base}img/lumiset/card-${file}.webp" alt="" loading="lazy"></${tag}>`);
const category = (table, tag, name, symbol, x, y) => add(table, `<${tag} ${tag === 'button' ? 'type="button" aria-pressed="false"' : ''} class="cat ${symbol}" style="--c:${light[symbol]};z-index:3;left:${x}cqw;top:${y}cqw"><b>${name}</b><svg viewBox="0 0 100 100"><path d="M54 5A45 45 0 0 1 91 69"/><path d="M87 76A45 45 0 0 1 13 76"/><path d="M9 69A45 45 0 0 1 46 5"/></svg></${tag}>`);
// Where the glass of a category breaks: seven pieces at the rim, and one at the heart for each of them.
const rim = [
  '74% 42%,86% 45%,99% 46%,115% 47%,112% 84%,99% 75%,87% 67%,75% 58%',
  '75% 58%,87% 67%,99% 75%,112% 84%,104% 103%,42% 112%,44% 99%,46% 85%,46% 71%',
  '46% 71%,46% 85%,44% 99%,42% 112%,-4% 103%,-13% 76%,1% 68%,12% 61%,24% 54%',
  '24% 54%,12% 61%,1% 68%,-13% 76%,-12% 7%,1% 15%,15% 20%,25% 29%',
  '25% 29%,15% 20%,1% 15%,-12% 7%,-4% -3%,31% -12%,35% 1%,40% 11%,39% 23%',
  '39% 23%,40% 11%,35% 1%,31% -12%,105% -9%,94% 1%,83% 12%,73% 23%',
  '73% 23%,83% 12%,94% 1%,105% -9%,104% -3%,115% 47%,99% 46%,86% 45%,74% 42%'];
const cuts = rim.flatMap(p => { const c = p.split(','); return [p, `49% 43%,${c.at(-1)},${c[0]}`]; });
// A whole set: its category card cracks, flares and breaks into pieces of its own glass.
async function shatter(table, cat, cards) {
  const q = table.clientWidth / 100, x = cat.offsetLeft / q + cat.offsetWidth / q / 2, y = cat.offsetTop / q + cat.offsetHeight / q / 2;
  cards.forEach(e => go(e, [{ opacity: 1 }, { opacity: 0 }], 120));
  await go(cat, [at(0, 0), at(0, 0, 'scale(1.05)')], 260);
  const flare = add(table, `<span class="flare" style="--c:${cat.style.getPropertyValue('--c')};z-index:9;left:${x - 50}cqw;top:${y - 53}cqw"></span>`);
  const bits = cuts.map(c => add(table, `<span class="bit ${cat.className}" aria-hidden="true" style="${cat.style.cssText};z-index:8;clip-path:polygon(${c})">${cat.innerHTML}</span>`));
  $$('.bit path', table).forEach(p => p.style.opacity = 1);
  go(cat, [{ opacity: 0 }, { opacity: 0 }], 1);
  go(flare, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(.4)', opacity: .7, offset: .26 }, { transform: 'scale(1)', opacity: 1, offset: .36 }, { transform: 'scale(1.1)', opacity: .8, offset: .55 }, { transform: 'scale(1.2)', opacity: 0 }], 1300, { easing: 'linear' });
  await Promise.all(bits.map((b, i) => {
    const c = cuts[i].split(',').map(p => p.split(' ').map(parseFloat)), mx = c.reduce((s, p) => s + p[0], 0) / c.length - 49, my = c.reduce((s, p) => s + p[1], 0) / c.length - 43;
    const l = Math.hypot(mx, my), dx = mx / l * q, dy = my / l * q, d = i % 2 ? 17 : 30, r = (i * 37 % 11 - 5) * 9;
    b.style.transformOrigin = `${49 + mx}% ${43 + my}%`;
    return go(b, [{ ...at(0, 0, 'scale(1.05)'), opacity: 1 }, { ...at(dx, dy, 'scale(1.05)'), opacity: 1, offset: .1 }, { ...at(dx * 1.6, dy * 1.6, 'scale(1.06)'), opacity: 1, offset: .24, easing: 'cubic-bezier(.1,.7,.4,1)' }, { ...at(dx * d, dy * d, `rotate(${r * .8}deg)`), opacity: 1, offset: .6 }, { ...at(dx * d * 1.15, dy * d * 1.15 + 12 * q, `rotate(${r}deg) scale(.8)`), opacity: 0 }], 1500, { easing: 'linear' });
  }));
  [flare, ...bits].forEach(e => e.remove());
}
// One card slides over the table and in behind its category; the ring lights up by a third.
async function tuck(table, card, cat, nth) {
  const q = table.clientWidth / 100, r = getComputedStyle(card).getPropertyValue('--r');
  const tx = cat.offsetLeft + (cat.offsetWidth - card.offsetWidth) / 2 - card.offsetLeft, ty = cat.offsetTop + 3 * q - card.offsetTop, side = ty > 0 ? -14 : 14;
  card.style.zIndex = 7;
  await go(card, [at(0, 0), at(0, -5 * q, 'scale(1.06)'), at(tx * .9, ty + side * q, 'scale(1.02)')], 480);
  card.style.zIndex = 2;
  await go(card, [at(tx * .9, ty + side * q, 'scale(1.02)'), at(tx, ty, `rotate(${-r}deg) scale(.98)`)], 260);
  cat.style.setProperty('--n', nth + 1); go($$('path', cat)[nth], [{ opacity: 0 }, { opacity: 1 }], 240);
}
Object.assign(window.play, { glass, category, shatter, tuck });
$$('button.table').forEach(table => {
  const cat = category(table, 'span', 'things that glow', 'glow', 33, 3);
  const els = [['candle', 'candle', [3, 50, -7]], ['oil lantern', 'lantern', [36.5, 56, 2]], ['firefly', 'firefly', [70, 49, 8]]].map(([n, f, p], i) => glass(table, 'span', n, f, p, 4 + i));
  stage(table, async rest => {
    await rest(1100);
    for (let i = 0; i < 3; i++) { await tuck(table, els[i], cat, i); await rest(i < 2 ? 260 : 420); }
    await shatter(table, cat, els);
    await rest(500);
    const q = table.clientWidth / 100;
    cat.style.setProperty('--n', 0); $$('path', cat).forEach(a => go(a, [{ opacity: 0 }, { opacity: 0 }], 1));
    go(cat, [{ ...at(0, -8 * q), opacity: 0 }, { ...at(0, 0), opacity: 1 }], 600);
    els.forEach((e, i) => { e.style.zIndex = 4 + i; });
    await Promise.all(els.map((e, i) => go(e, [{ ...at(0, 24 * q), opacity: 0 }, { ...at(0, 0), opacity: 1 }], 620, { delay: 200 + i * 120 })));
    await rest(1600);
  });
});

/* ---------- Postlet ---------- */
function matching(box) {
  const btns = $$('button', box), card = $('.card', box); let hands = 0, seen = false, tick = 0;
  btns.forEach(b => b.ariaPressed = 'false');
  const left = () => btns.filter(b => !b.classList.contains('done'));
  const land = () => { card.style.visibility = ''; go(card, [{ opacity: 0, transform: 'translate3d(12%,-26%,0) rotate(13deg) scale(1.12)' }, { opacity: 1, offset: .5 }, { opacity: 1, transform: 'none' }], 700); };
  const join = (a, b) => { [a, b].forEach(n => { n.classList.add('done'); n.ariaLabel = `${n.textContent}, matched`; }); if (!left().length && !still) setTimeout(land, 420); };
  if (still) { btns.forEach(b => b.classList.add('done')); return; }
  card.style.visibility = 'hidden';
  pairs(btns, (a, b) => a.parentNode !== b.parentNode && a.dataset.w === b.dataset.w, join);
  box.addEventListener('click', () => { hands = Date.now(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe(box);
  setInterval(() => {
    const l = left(); if (!seen || !l.length || Date.now() - hands < 7000 || ++tick % 2) return;
    const a = l[0], b = l.find(n => n !== a && n.dataset.w === a.dataset.w);
    a.ariaPressed = 'true'; setTimeout(() => { a.ariaPressed = 'false'; if (!a.classList.contains('done')) join(a, b); }, 600);
  }, 800);
}
window.play.matching = matching;
$$('.words').forEach(matching);

// Pictures that live in the style sheet cannot load lazily. The ones far down the home page (body.early) wait for the first scroll.
const awake = () => document.body.classList.remove('early');
if (scrollY || location.hash || innerHeight > 1300) awake(); else addEventListener('scroll', awake, { once: true, passive: true });

/* ---------- the bar knows which world you are in ---------- */
const links = $$('.home .bar nav a');
if (links.length) {
  const spy = new IntersectionObserver(es => es.forEach(e => { const l = links.find(a => a.hash === '#' + e.target.id); if (e.isIntersecting) { links.forEach(a => a.removeAttribute('aria-current')); l.setAttribute('aria-current', 'true'); } else l.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -50%' });
  links.forEach(a => spy.observe($(a.hash)));
  new IntersectionObserver(([e]) => $('.bar').classList.toggle('past', !e.isIntersecting), { rootMargin: '-90px 0px 0px' }).observe($('.stack'));
}
})();
