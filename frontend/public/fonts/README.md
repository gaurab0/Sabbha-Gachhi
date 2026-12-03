# Self-hosted fonts

These files are the Latin/Devanagari subsets of the fonts used by the site,
downloaded from the Google Fonts CSS API so the app does not depend on a
third-party font host at runtime. They are declared in `src/fonts.css` and
preloaded from `index.html`.

| Family | File | Weights |
| --- | --- | --- |
| Newsreader | `newsreader-latin.woff2` | 400–600 |
| Newsreader | `newsreader-latin-ext.woff2` | 400–600 |
| Newsreader italic | `newsreader-latin-italic.woff2` | 400 |
| Plus Jakarta Sans | `plus-jakarta-sans-latin.woff2` | 400–600 |
| Plus Jakarta Sans | `plus-jakarta-sans-latin-ext.woff2` | 400–600 |
| Noto Sans Devanagari | `noto-sans-devanagari-devanagari.woff2` | 400–600 |
| Noto Serif Devanagari | `noto-serif-devanagari-devanagari.woff2` | 400–600 |

Sources:

- https://fonts.google.com/specimen/Newsreader
- https://fonts.google.com/specimen/Plus+Jakarta+Sans
- https://fonts.google.com/specimen/Noto+Sans+Devanagari
- https://fonts.google.com/specimen/Noto+Serif+Devanagari

All four families are licensed under the SIL Open Font License 1.1. The
upstream license texts are kept next to the files as `OFL-*.txt`.

When a family or weight changes, fetch the Google Fonts CSS with a modern
browser user agent, keep only the `latin`, `latin-ext` and `devanagari`
subsets, and replace the corresponding `.woff2` files plus the matching
`@font-face` blocks in `src/fonts.css`. Keep the preload list in `index.html`
limited to the fonts the first screen actually uses.
