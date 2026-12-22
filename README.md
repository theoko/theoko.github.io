# theoko.github.io

My home page and seven projects that run in the browser. There is no server: GitHub Pages serves the files, and each app does its work on the visitor's device.

| Address | What it does | Where its data comes from |
|---|---|---|
| [/tsearch/](https://theoko.github.io/tsearch/) | Search engine and knowledge graph over Wikipedia pages and your own files (PDF, Word, EPUB, notes, bookmarks, whole folders), with pictures, news and free videos; [a map of who owns what](https://theoko.github.io/tsearch/money.html), from large funds to members of the House; puts two subjects side by side; answers sums, units, currencies, dates, weather and meanings itself; [Claude can ask it too](https://theoko.github.io/tsearch/claude.html) | Crawled weekly by GitHub Actions; pictures, news, videos, weather (Open-Meteo), rates (ECB through Frankfurter), meanings (Wiktionary) and the facts of a comparison (Wikidata) live; the map of owners from Form 13F and House reports |
| [/argus/](https://theoko.github.io/argus/) | Searches eight public sources from one TOML manifest, scores the results, puts those about the same thing together, learns from what you keep, shows whether more is written about a subject every year, who writes it, which works it is built on and which papers were retracted, and says of each result whether it is a preprint, free to read or given up; [/argus/places/](https://theoko.github.io/argus/places/) keeps your own spots per city | Public APIs, OpenStreetMap and Wikipedia, live; spots stay on the device |
| [/greek-events/](https://theoko.github.io/greek-events/) | Greek community events and places, one list of festivals, parades, dances and shows for all cities, what is new since your last visit, events that you add from a post or a photo of a poster, restaurants, bakeries and shops with "open now", feast days with the churches that carry their name and the hours of every church for the next one, your own plan and calendars to subscribe to | Collected daily from OpenStreetMap's places and the organizers' own sites, food and shops weekly from OpenStreetMap; feast days calculated from the date of Easter; places anywhere from OpenStreetMap, live |
| [/stock-trends/](https://theoko.github.io/stock-trends/) | Your own account from your broker's file with what deserves a look, companies you follow with what is new since your last visit and when their next results are likely, insider trades, a page and a feed for every trading day, Congress, contracts, lobbying, what large funds own and what came of following them, shares that several kinds of filings agree on, fear and greed for every company and whether it paid to buy fear, option strategies, a five-year backtest of what insiders and members of the House bought, puts under what insiders paid and what selling such puts came to, what the whole market costs against GDP since 1952 | Collected daily from SEC, House and Senate filings, funds from the SEC's Form 13F data, the market's price from the Federal Reserve's Financial Accounts; contracts, company filings and option chains live |
| [/0dte/](https://theoko.github.io/0dte/) | Opening-range backtester over up to five years of Bitcoin or Ether, results by year and quarter, parameter sweep, three earlier rule sets on the same days, a verdict with fixed conditions, priced 3:30 spread, how far options expected each session to go and how far it went, a forward test with frozen rules, past sessions to trade yourself against the rules, live session, gamma map and its history | Binance, Coinbase and Deribit, asked by the visitor's browser and kept on the device; one gamma reading a day kept by GitHub Actions; or your own CSV |
| [/getmycoat/](https://theoko.github.io/getmycoat/) | Coat check with QR tickets, works offline, in Greek and English for the desk and thirteen languages for guests, with a practice night to try it on; prints the poster, table cards and hanger numbers; a photo of each coat for the desk; one ticket for all the coats of a guest; a list of what to bring when a line is waiting; two devices can share one list over the venue's Wi-Fi; peak hours, stay and takings over all nights; how the rest of tonight usually goes and when the hangers run out; how many people a night needs at the desk, half hour by half hour | Stays on the device |
| [/dev-env-ai/](https://theoko.github.io/dev-env-ai/) | Turns a stack, a project folder, the address of a public GitHub project or a pasted setup guide into an install script and into tasks that VS Code runs step by step, checks what a computer has already, writes a dev container, a Compose file and a CI workflow with matching versions, says which packages of a project have known security holes and which version closes them, and explains a pasted error | Built-in package list; security holes from OSV.dev, only when asked; end-of-support dates daily from endoflife.date, image versions from Docker Hub and the Microsoft registry; optional Ollama or in-browser model |

## Work on it

There is no build step and nothing to install.

```sh
python3 -m http.server 8000      # then open http://localhost:8000
node --test tests/*.test.mjs     # Node 22.7 or newer
```

Shared styles and helpers are in `assets/`. `index.html` is the home page; its lines about each app come from `data/home/index.json`, which `scripts/home.mjs` writes after the other collectors. Each page names all of its modules in its head, so that a browser fetches them together. After an import changes, run `node scripts/heads.mjs`; a test fails until then.

## Data

`.github/workflows/refresh-data.yml` runs every day at 10:23 UTC and commits what it collects to `data/`. Run it by hand from the Actions tab. One source failing does not stop the others, and the last good files stay in place.

Optional: set the repository variable `SEC_CONTACT` to an address where the SEC can reach you. It is sent with requests to sec.gov, as the SEC asks of automated readers.

## Third-party code

[Leaflet](https://leafletjs.com) (BSD-2), [jsQR](https://github.com/cozmo/jsQR) (Apache-2.0), [Tesseract.js](https://github.com/naptha/tesseract.js) with its English and Greek data (Apache-2.0) and [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) are in `assets/vendor/` with their licenses. So are the fonts Inter, JetBrains Mono, Space Grotesk, Source Sans 3, Source Code Pro, Instrument Serif, IBM Plex Mono and Roboto (SIL Open Font License 1.1). `src/`, `dist/`, `package.json` and `webpack.config.js` belong to the 2019 version of the site and are not used.
