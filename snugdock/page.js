// Snugdock page: send each cluster to a shuttle, change the view, play the clips on screen
(() => {
const { $, $$, still, go, at, ship, pod, load, launch, crystal, slotY } = window.play;

const bay = $('.fit'), tell = $('.tell'), X = [-82, 0, 82], line = [2, 3, 1], start = [1, 3, 2];
let ships, free, queue, boxes, busy = false, hands = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));
const word = n => ['no', 'one', 'two', 'three'][n];
const buttons = X.map((x, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--x', x);
  b.addEventListener('click', () => { hands = Date.now(); send(i); }); return b;
});
const names = () => buttons.forEach((b, i) => { b.ariaLabel = `${['Left', 'Middle', 'Right'][i]} shuttle, ${free[i] ? word(free[i]) + ' free' : 'gone'}`; b.disabled = !free[i]; });
const ask = () => { tell.textContent = `${word(queue[0])[0].toUpperCase() + word(queue[0]).slice(1)} ${queue[0] > 1 ? 'crystals wait' : 'crystal waits'} in the middle pod.`; };
function pods() {
  (boxes || []).forEach(b => b.remove());
  boxes = queue.slice(0, 2).map((n, i) => pod(bay, i ? 74 : 0, 'blue', n)); if (boxes[1]) boxes[1].classList.add('next');
}
function reset() {
  bay.textContent = ''; free = [...start]; queue = [...line];
  ships = X.map((x, i) => ship(bay, x, 'blue', 4 - free[i])); pods(); bay.append(...buttons); names(); ask();
}
async function send(i) {
  if (busy || !free[i]) return;
  const n = queue[0];
  if (free[i] < n) {
    tell.textContent = `${word(n)[0].toUpperCase() + word(n).slice(1)} crystals, ${word(free[i])} free. A cluster never splits, so it waits.`;
    if (!still) go(ships[i], [0, -1.6, 1.6, -1, 1, 0].map(x => at(x * ships[i].offsetWidth / 66, 0)), 340, { fill: 'none' });
    return;
  }
  busy = true;
  const box = boxes.shift(), had = free[i];
  if (!still) await load(box, ships[i], had);
  box.remove(); free[i] -= n; queue.shift();
  for (let k = 0; k < n; k++) $('.shut', ships[i]).insertAdjacentHTML('beforebegin', crystal('blue', slotY[had - 1 - k]));
  if (!free[i]) {
    tell.textContent = 'Full in one flow. Off it goes.';
    if (still) ships[i].style.visibility = 'hidden'; else await launch(ships[i], [60, 34, -20][i]);
  }
  names();
  if (!queue.length) { tell.textContent = 'Three clusters, three launches, nothing left over.'; await wait(3600); reset(); }
  else {
    pods();
    if (Math.max(...free) < queue[0]) { tell.textContent = `${word(queue[0])[0].toUpperCase() + word(queue[0]).slice(1)} crystals and no shuttle with the room. The same line comes back.`; await wait(4200); reset(); }
    else { ask(); }
  }
  busy = false;
}
reset();
if (!still) {
  let seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .4 }).observe(bay);
  setInterval(() => { if (seen && !busy && document.visibilityState === 'visible' && Date.now() - hands > 9000) send(free.indexOf(queue[0])); }, 2600);
}

$$('.knobs button').forEach(b => b.addEventListener('click', () => {
  $('.porthole').dataset.view = b.dataset.to;
  $$('.knobs button').forEach(o => { o.ariaPressed = String(o === b); });
}));

// clips play only while they are on screen; with reduced motion they wait for the visitor
$$('.clips video').forEach(v => {
  if (still) { v.controls = true; return; }
  new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => { v.controls = true; }); else v.pause(); }, { threshold: .5 }).observe(v);
});
})();
