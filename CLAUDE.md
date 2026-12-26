# theoko.github.io

Home page and eleven browser apps, served by GitHub Pages from `master`. Merging to `master` publishes.

## Rules

- No server and no build step. Plain ES modules; third-party code only in `assets/vendor/`, with its license.
- No private data. Nothing from the private project repositories, licensed market data (SPX, ThetaData), personal details of private people, keys or personal notes may be committed. Test fixtures are made up.
  - Exception, approved by the owner once on 2026-12-22: the front-end design of the original apps (HTML, CSS and icons) and the 1,470 notes in `tsearch/notes.json`. It covers nothing else and no later additions.
- `data/` is written by `.github/workflows/refresh-data.yml` and `.github/workflows/refresh-filings.yml`. Do not edit it by hand.
- Text from outside goes into the page with `h()` from `assets/lib/dom.js`, never as HTML. Outside links go through `safeUrl()`.
- Say on the page what a number is based on, and show an error when a source fails. Never show made-up data as real.
- GetMyCoat keeps customer data on the device. Links and QR codes never carry a phone number except the one a customer sends to the venue.

## The design, since 4.0.0

Every page was rebuilt on 2026-12-24 so that the site is easier to understand. New features go into this design, not next to it.

- One idea and one main button on a first screen. The bar has six links at most. Something new goes to the page where a visitor needs it, behind a `<details>` when it is for few, and not into the menu.
- Use what is there: `.site-bar`, `.hello`, `.sub`, `.btn`, `.btn.primary`, `.panel`, `.stack`, `.row`, `.tabs`, `.note`, `details`, tables with `dataTable()`. A project's stylesheet holds its colours at the top and what only it has. No `style="…"`, no second frame, no colour that is not a variable.
- No emoji and no signs such as ✦ as icons, no labels in capitals. Icons are inline SVG with `.icon`.
- Words that a visitor would use, in sentence case. Explain a technical word where it first appears. Nothing about how the code works or what an older version did.
- Fear is blue and greed is orange. Green and red mean up and down, or bought and sold, and nothing else.
- Answers above the results in tSearch: a card of class `overview` with `label()`, `.ov-text`, `.ov-cite` for a source and `.ov-note` for what the answer is based on.
- When a merge meets both, rules and numbers come from the newer rule, layout and words from this design. Do not take an old `index.html`, `app.js` or stylesheet whole.
- Before a merge look at the page at 1440 and 390 px, dark and light, and in Greek where there is Greek: nothing wider than the screen, controls 44 px high, nothing cut.

## Layout

- `assets/app.css`, `assets/lib/`: shared style, DOM, tables, charts, CSV, Deribit, data loading
- The last part of `assets/app.css` is the frame that all projects share: `.site-bar` with `.site-up`, `.site-mark` and `.site-nav`, `.hello`, `.sub`, `.eyebrow`, `.rise`. A project sets its colours in its own stylesheet and adds no second frame. Titles stand in Instrument Serif, which has no Greek letters, so `lang="el"` switches them to Inter.
- `images/apps/*.webp`: the pictures on the home page, 960x600, taken from a window of 1440x900. Take a new one when a first screen changes.
- `<app>/index.html` and `app.js`: the page; the other files in the folder hold logic without DOM, so tests can import them
- `scripts/`: the collectors GitHub Actions runs
- `tests/`: `node --test tests/*.test.mjs`

After a change to a script or a stylesheet run `node scripts/heads.mjs`. It writes a new address for it into the pages, so that no browser mixes old files with new ones.

When an app's rules change, change its test in the same commit and add a line to `CHANGELOG.md`.
