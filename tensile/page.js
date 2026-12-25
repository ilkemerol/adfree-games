// Tensile page: pick a target, compare two orders, change the rope
(() => {
const { $, $$, base, nail, rope, NECK } = window.play;

const board = $('.board'), targets = $('.targets');
['Adds to 19', 'Multiplies to 24', 'Differs by 26', 'Divides to 3', 'x + 2y = 30'].forEach((t, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = t; b.ariaPressed = String(!i);
  b.addEventListener('click', () => board.dispatchEvent(new CustomEvent('deal', { detail: i })));
  targets.append(b);
});
board.addEventListener('dealt', e => $$('button', targets).forEach((b, i) => { b.ariaPressed = String(i === e.detail); }));

// six nails that add up to 12 in pairs; data-ropes says which ones are joined
const spots = [[14, 34], [48, 12], [88, 40], [80, 86], [72, 22], [22, 82]], values = [5, 7, 5, 7, 4, 8];
$$('.mini').forEach(box => {
  const nails = spots.map((p, i) => { const n = nail(box, p, i, 'span'); $('b', n).textContent = values[i]; return n; });
  const ropes = document.createElement('div'); box.prepend(ropes);
  const list = (box.dataset.ropes || '').split(' ').map(p => p.split('-').map(Number));
  list.flat().forEach(i => nails[i].classList.add('done'));
  const draw = () => {
    ropes.textContent = '';
    list.forEach(([a, b]) => rope(ropes, nails[a], nails[b], false));
    if (!box.dataset.stuck) return;
    const mid = i => [nails[i].offsetLeft + nails[i].offsetWidth / 2, nails[i].offsetTop + nails[i].offsetWidth * NECK];
    const [p, q] = box.dataset.stuck.split('-').map(i => mid(+i)), [r, s] = list[0].map(mid);
    const dx = q[0] - p[0], dy = q[1] - p[1], ex = s[0] - r[0], ey = s[1] - r[1], t = ((r[0] - p[0]) * ey - (r[1] - p[1]) * ex) / (dx * ey - dy * ex);
    ropes.insertAdjacentHTML('beforeend', `<div class="stuck" style="left:${p[0]}px;top:${p[1]}px;width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)"></div><div class="cross" style="left:${p[0] + dx * t}px;top:${p[1] + dy * t}px"></div>`);
  };
  new ResizeObserver(draw).observe(box);
});

$$('.rack button').forEach(b => {
  const url = part => `url(${base}img/tensile/${b.dataset.rope.replace('rope', part)}.webp)`;
  $('i', b).style.backgroundImage = url('rope');
  b.addEventListener('click', () => {
    ['rope', 'ring', 'knot'].forEach(part => document.body.style.setProperty(`--${part}`, url(part)));
    $$('.rack button').forEach(o => { o.ariaPressed = String(o === b); });
  });
});
})();
