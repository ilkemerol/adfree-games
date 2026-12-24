# AdFree Games

The studio site: https://ilkemerol.github.io/adfree-games/

Plain HTML, CSS and a little JavaScript. No framework, no build step, no request to another site. GitHub Pages serves the `main` branch, so a push to `main` publishes.

## Pages

| Page | File |
|---|---|
| Home, the six worlds | `index.html` |
| Game pages | `tensile/`, `tidefill/`, `snugdock/`, `rakestone/`, `lumiset/`, `postlet/` (each `index.html`, `page.css`, `page.js`) |
| Support | `<game>/support.html` |
| Privacy policy | `<game>/privacy.html`, `privacy-tr.html`; Postlet also `privacy-ro.html`, `privacy-es.html` |
| Not found | `404.html` |

The addresses of the support and privacy pages are in the App Store. Do not rename them.

## Files

- `site.css`: the studio (bar, gold button, footer), the worlds of the home page, and the parts the game pages share
- `site.js`: the small pieces of play. Game pages use them through `window.play`
- `rakestone/board.js`: the board of Rakestone with the rule of the game and its first five levels. `site.js` loads it when a `.pit` comes near the screen; its pictures come from the atlas of the game
- `belge.css`: the support and privacy pages
- `img/`: `sign.webp` and the game icons for every page; one folder per game; `og/` for shared links
- `font/`: Nunito, Alfa Slab One, Righteous, Fraunces, Caveat (all SIL Open Font License, texts alongside)
- `sitemap.xml`: add a line for every new page

## Common changes

- **New drawing of the studio sign:** replace `tools/sign.webp` (transparent, about 1000 px), then run `node tools/brand.mjs`. It makes the sign, the favicon, the touch icon and the pictures for shared links. It needs Node 22 and Google Chrome.
- **Lumiset is out:** replace the "Coming soon to the App Store" lines in `index.html` and `lumiset/index.html` (two places), and "Coming soon" in the list of worlds at the end of the other game pages, with the store button.
- **Rakestone is out:** the same for `index.html` and `rakestone/index.html` (two places), "Coming soon" in the list of worlds, and "Coming soon to the App Store" in the two descriptions of `rakestone/index.html`. Store link: `https://apps.apple.com/app/id6851641077`.
- **A new language in Postlet:** add it to `languages` in `postlet/page.js`, and change the sentences in `index.html` and `postlet/index.html`.
- **A store link** opens in a new tab: `target="_blank" rel="noopener"` and a hidden "(opens in a new tab)".

To look at the site locally: `python3 -m http.server` in the folder above a copy named `adfree-games`, then open `/adfree-games/`.

Contact: ilkem.erol@hotmail.com
