// Light over the pool: morning, sunset, moonlight
(() => {
const { $, $$ } = window.play;
$$('.dial button').forEach(b => b.addEventListener('click', () => {
  $('.hours').dataset.hour = b.dataset.to;
  $$('.dial button').forEach(o => { o.ariaPressed = String(o === b); });
}));
})();
