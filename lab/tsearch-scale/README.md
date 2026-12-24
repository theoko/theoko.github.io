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

`.github/workflows/tsearch-scale.yml` runs the trial with real pages. It publishes nothing: the numbers are in its log.

Known limits: the builder keeps all titles and words in memory (at most 16.7 million of each); only the title and the opening of a page are indexed; no phrases; a list of very many pages has its table of pieces read whole; the map has no lines and no names for groups yet; a page cannot be taken out without building again.
