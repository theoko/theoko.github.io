# theoko.github.io

Home page and eleven browser apps, served by GitHub Pages from `master`. Merging to `master` publishes.

## Rules

- No server and no build step. Plain ES modules; third-party code only in `assets/vendor/`, with its license.
- No private data. Nothing from the private project repositories, licensed market data (SPX, ThetaData), personal details of private people, keys or personal notes may be committed. Test fixtures are made up.
  - Exception, approved by the owner once on 2026-12-22: the front-end design of the original apps (HTML, CSS and icons) and the 1,470 notes in `tsearch/notes.json`. It covers nothing else and no later additions.
- `data/` is written by `.github/workflows/refresh-data.yml`. Do not edit it by hand.
- Text from outside goes into the page with `h()` from `assets/lib/dom.js`, never as HTML. Outside links go through `safeUrl()`.
- Say on the page what a number is based on, and show an error when a source fails. Never show made-up data as real.
- GetMyCoat keeps customer data on the device. Links and QR codes never carry a phone number except the one a customer sends to the venue.

## Layout

- `assets/app.css`, `assets/lib/`: shared style, DOM, tables, charts, CSV, Deribit, data loading
- `<app>/index.html` and `app.js`: the page; the other files in the folder hold logic without DOM, so tests can import them
- `scripts/`: the collectors GitHub Actions runs
- `tests/`: `node --test tests/*.test.mjs`

After a change to a script or a stylesheet run `node scripts/heads.mjs`. It writes a new address for it into the pages, so that no browser mixes old files with new ones.

When an app's rules change, change its test in the same commit and add a line to `CHANGELOG.md`.
