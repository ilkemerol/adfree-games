// Lumiset page: sort six cards into two sets, light the objects on the shelf
(() => {
const { $, $$, still, go, at, pairs, glass, category, shatter, tuck } = window.play;

const table = $('.sorter'), hint = $('.hint');
const deal = [['firefly', 'firefly', 0, [2, 59, -6]], ['arctic fox', 'arcticfox', 1, [36, 55, 3]], ['candle', 'candle', 0, [71, 60, 7]], ['penguin', 'penguin', 1, [6, 85, 5]], ['oil lantern', 'lantern', 0, [39, 83, -4]], ['polar bear', 'polarbear', 1, [70, 86, -5]]];
let cats, cards, count, hands = 0, turn = 0;
const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
function set() {
  table.textContent = ''; count = [0, 0]; const id = ++turn;
  cats = [category(table, 'button', 'things that glow', 'glow', 8, 3), category(table, 'button', 'polar animals', 'polar', 58, 3)];
  cards = deal.map(([n, f, , p], i) => glass(table, 'button', n, f, p, 4 + i));
  hint.textContent = 'Six cards, two sets.';
  const home = c => deal[cards.indexOf(c)][2];
  pairs([...cats, ...cards], (a, b) => {
    const c = cards.includes(a) ? a : b, k = cats.includes(a) ? a : b, ok = cards.includes(c) && cats.includes(k) && cats[home(c)] === k;
    if (!ok) hint.textContent = cards.includes(c) && cats.includes(k) ? 'Not that one. It slides back, at no cost.' : 'Now touch the place it belongs to.';
    return ok;
  }, async (a, b) => {
    const c = cards.includes(a) ? a : b, h = home(c), k = cats[h];
    if (c.classList.contains('done') || id !== turn) return;
    c.classList.add('done'); c.disabled = true; const n = count[h]++;
    hint.textContent = count[h] < 3 ? `${count[h]} of 3 home.` : 'The set is whole.';
    if (still) c.style.visibility = 'hidden'; else await tuck(table, c, k, n);
    if (n < 2) return;
    k.classList.add('done'); k.disabled = true;
    if (still) k.style.visibility = 'hidden'; else await shatter(table, k, cards.filter(x => home(x) === h));
    if (count[0] + count[1] === 6 && id === turn) { hint.textContent = 'Table clear.'; await wait(1800); if (!still) set(); }
  });
  if (!still) cards.forEach((c, i) => go(c, [{ ...at(0, 60), opacity: 0 }, { ...at(0, 0), opacity: 1 }], 520, { delay: i * 70, fill: 'backwards' }));
}
set();
table.addEventListener('click', e => { if (e.isTrusted) hands = Date.now(); });
if (!still) {
  let seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe(table);
  setInterval(() => {
    if (!seen || document.visibilityState !== 'visible' || Date.now() - hands < 9000) return;
    const i = [1, 0, 3, 2, 5, 4].find(i => !cards[i].classList.contains('done')); if (i === undefined) return;
    $$('[aria-pressed=true]', table).forEach(b => b.click());
    cards[i].click(); setTimeout(() => { if (cards[i].ariaPressed === 'true') cats[deal[i][2]].click(); }, 520);
  }, 2300);
}

$$('.shelf button').forEach(b => b.addEventListener('click', () => { b.ariaPressed = String(b.ariaPressed !== 'true'); }));
})();
