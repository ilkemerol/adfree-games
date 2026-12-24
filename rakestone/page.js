// Rakestone page: the first five levels, and one board in four themes
(() => {
const { $, $$, add } = window.play;

const pit = $('.pit'), hint = $('.hint'), box = $('.levels'); let hands = 0;
hint.textContent = 'These are the first five levels of the game. Pull sideways anywhere on the board, or take hold of a wall.';
const tiles = [1, 2, 3, 4, 5].map((n, i) => { const b = add(box, `<button type="button" aria-label="Level ${n}" aria-pressed="${!i}">${n}</button>`); b.addEventListener('click', () => pit.dispatchEvent(new CustomEvent('deal', { detail: i }))); return b; });
pit.addEventListener('dealt', e => tiles.forEach((b, i) => { b.ariaPressed = String(i === e.detail); }));
// The words follow the visitor's own pulls, not the board that plays by itself.
for (const n of ['pointerdown', 'click']) pit.addEventListener(n, () => { hands = Date.now(); });
pit.addEventListener('pulled', e => { if (Date.now() - hands < 15000) hint.textContent = e.detail ? `${e.detail} ${e.detail > 1 ? 'stones' : 'stone'} left.` : 'The board is clear.'; });

$$('.dial button').forEach(b => b.addEventListener('click', () => {
  $('.themes').dataset.theme = b.dataset.to;
  $$('.dial button').forEach(o => { o.ariaPressed = String(o === b); });
}));
})();
