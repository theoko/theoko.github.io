# tSearch at scale: a trial

A search index and a map that a browser reads in parts, so that the number of pages is no longer bound to what a visitor downloads. Nothing here is linked from the site.

- `build.mjs` makes the index: word lists in the order of standing, a dictionary, texts, neighbours
- `far.js` reads it with HTTP Range requests; `both.js` lets the engine of the site order what it finds, together with the pages every visitor has
- `tiles.mjs` groups the pages by their links, gives each a place and cuts the map into squares; `tiles-read.js` reads the squares on the screen
- `extract.mjs`, `source.mjs`: pages from Wikimedia's search-index dumps, from the site, or made up for trying a size
- `judge.mjs`, `browser.mjs`, `trial.mjs`: what a search reads, whether the beginnings of the lists give the same ten as the whole lists, the site's self-test, and the time in a real browser

```
node --test lab/tsearch-scale/scale.test.mjs
node lab/tsearch-scale/trial.mjs <index folder> <english.gz,…> [greek.gz,…] [how many English pages, best known first]
node lab/tsearch-scale/browser.mjs <index folder> [delay in ms] [megabits] [picture.png]
```

`.github/workflows/tsearch-scale.yml` runs the trial with real pages when `RUN` changes on its branch; it takes about an hour and a half, most of it for reading the dumps. It publishes nothing: the numbers are in its log. `look.mjs` says there what kinds of pages were read.

Measured on 24 December 2026 with all of the Greek Wikipedia and 23 of the 67 files of the English one:

| Pages | Index and map | Read for one search | Chrome, 60 ms and 10 Mbit | 150 ms and 4 Mbit | Same ten as whole lists | Self-test |
| --- | --- | --- | --- | --- | --- | --- |
| 533,339 | 344 MB | 184 kB, 54 requests | 0.59 s | 1.4 s | 100% | 130 of 134 |
| 1,111,687 | 665 MB | 201 kB, 56 requests | 0.63 s | 1.5 s | 98% | 130 of 134 |
| 2,643,114 | 1.4 GB | 261 kB, 56 requests | 0.69 s | 1.6 s | 98% | 129 of 134 |

The first two sizes read lists whole up to 256 kB, the last one up to 640 kB; with 256 kB it gave 89% and with 1 MB 100%. The site alone passes 134 of 134: with more pages a few right ones come second to sixth.

Known limits: the builder keeps all titles and words in memory (at most 16.7 million of each); only the title and the opening of a page are indexed; no phrases; a list of very many pages has its table of pieces read whole; the map has no lines and no names for groups yet; a page cannot be taken out without building again.
