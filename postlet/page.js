// Postlet page: languages, words, one grammar question, one word of a text
(() => {
const { $, $$, base, matching } = window.play;

// One entry per live language. To add one: its words (with a picture that shows them) and its postcards.
const languages = [
  { code: 'tr', name: 'Turkish', from: 'English', fromCode: 'en', words: [['martı', 'seagull'], ['kule', 'tower'], ['deniz', 'sea']], card: 'postcard-galata', alt: 'Postcard from Istanbul: a stone tower above red roofs, the sea behind it, seagulls in the air.',
    album: [['turk-kahvesi', 'Turkish coffee'], ['kapadokya-balon', 'Balloons over Cappadocia'], ['bogaz-vapur', 'Ferry on the Bosphorus'], ['pamukkale', 'Pamukkale'], ['kas-koy', 'A bay near Kaş'], ['lale-bahari', 'Tulip spring']] },
  { code: 'es', name: 'Spanish', from: 'English', fromCode: 'en', words: [['calle', 'street'], ['puerta', 'door'], ['flor', 'flower']], card: 'es-cordoba-calleja', alt: 'Postcard from Córdoba: a white cobbled street with red flowers in blue pots and a red door at its end.',
    album: [['naranjas-valencia', 'Oranges in Valencia'], ['molinos-la-mancha', 'Windmills of La Mancha'], ['paella', 'Paella'], ['patio-andaluz', 'An Andalusian patio'], ['costa-brava-cala', 'A cove on the Costa Brava'], ['pueblo-blanco', 'A white village']] },
  { code: 'ro', name: 'Romanian', from: 'English', fromCode: 'en', words: [['tren', 'train'], ['pădure', 'forest'], ['râu', 'river']], card: 'ro-mocanita', alt: 'Postcard from Romania: a small red steam train in a valley, a dark forest beside it, a river behind.',
    album: [['brasov-acoperisuri', 'Roofs of Brașov'], ['papanasi', 'Papanași'], ['mocanita', 'The Mocănița train'], ['castelul-bran', 'Bran Castle'], ['marea-neagra', 'The Black Sea'], ['maramures-sat', 'A village in Maramureș']] },
  { code: 'en', name: 'English', from: 'Turkish', fromCode: 'tr', words: [['bridge', 'köprü'], ['river', 'nehir'], ['boat', 'tekne']], card: 'en-london-tower-bridge', alt: 'Postcard from London: Tower Bridge over a wide river with two boats.',
    album: [['london-tower-bridge', 'Tower Bridge'], ['afternoon-tea', 'Afternoon tea'], ['canal-narrowboat', 'Canal narrowboat'], ['cornwall-harbour', 'Cornwall harbour'], ['cape-cod-lighthouse', 'Cape Cod lighthouse'], ['cotswolds-spring', 'Cotswolds spring']] },
];
const order = [2, 0, 1]; // right column, so that no pair stands side by side

function learn(l) {
  const size = l.card === 'postcard-galata' ? [900, 600] : [600, 400];
  $('.desktop').innerHTML = `<div class="words" role="group" aria-label="Match three ${l.name} words with their ${l.from} translation.">
    <div class="col" lang="${l.code}">${l.words.map((w, i) => `<button type="button" data-w="${i}">${w[0]}</button>`).join('')}</div>
    <div class="col" lang="${l.fromCode}">${order.map(i => `<button type="button" data-w="${i}">${l.words[i][1]}</button>`).join('')}</div>
    <figure class="card"><i></i><img src="${base}img/postlet/${l.card}.webp" alt="${l.alt}" width="${size[0]}" height="${size[1]}"></figure></div>`;
  matching($('.words'));
  $('.album').innerHTML = l.album.map(([f, t]) => `<li><figure><i class="tape"></i><img src="${base}img/postlet/${l.code}-${f}.webp" alt="" width="600" height="400" loading="lazy"><figcaption>${t}</figcaption></figure></li>`).join('');
  $$('.pick button').forEach(b => { b.ariaPressed = String(b.dataset.code === l.code); });
}
languages.forEach(l => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.code = l.code;
  b.innerHTML = `${l.name}<small>from ${l.from}</small>`;
  b.addEventListener('click', () => learn(l)); $('.pick').append(b);
});
learn(languages[0]);

const gap = $('.gap'), note = $('.note');
$$('.options button').forEach(b => b.addEventListener('click', () => {
  $$('.options button').forEach(o => { o.ariaPressed = String(o === b); });
  gap.textContent = b.textContent; note.textContent = b.dataset.note;
  gap.className = 'gap filled' + (b.hasAttribute('data-right') ? ' right' : '');
}));
$('.word').addEventListener('click', e => { const g = $('.gloss'); g.hidden = !g.hidden; e.currentTarget.ariaExpanded = String(!g.hidden); });
})();
