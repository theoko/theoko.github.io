// Collected data lives in /data and is refreshed by .github/workflows/refresh-data.yml and refresh-filings.yml.
// The copy on GitHub's raw host is minutes old, the copy on this site changes when Pages rebuilds, so ask for the first and fall back to the second.
import { getJson } from './dom.js';
const RAW = 'https://raw.githubusercontent.com/theoko/theoko.github.io/master/data/';
const LOCAL = new URL('../../data/', import.meta.url).href;
const live = typeof location !== 'undefined' && location.hostname === 'theoko.github.io';
let preferRaw = live;
export async function loadData(path) {
  if (preferRaw) { try { return await getJson(RAW + path, { timeout: 7000, cache: 'no-cache' }); } catch (e) { if (!/^HTTP 4/.test(e.message)) preferRaw = false; /* a file that is not there says nothing about the host */ } }
  return getJson(LOCAL + path, { timeout: 15000, cache: 'no-cache' });
}
