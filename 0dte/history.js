// The daily gamma readings that GitHub Actions collects, because Deribit only answers for the present moment. No DOM.
export const COLUMNS = ['date', 'price', 'net', 'callWall', 'putWall', 'flip'], CURRENCIES = ['BTC', 'ETH'];
/** One row a day. The first reading of a day stays, so a second run changes nothing. */
export function addDay(list, row, keep = 1100) { if (list.some(r => r[0] === row[0])) return list; return [...list, row].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(-keep); }
export const reading = (date, spot, g, flip) => [date, Math.round(spot * 100) / 100, Math.round(g.net), g.callWall, g.putWall, flip == null ? null : Math.round(flip)];
export const unpack = (file, cur) => (file?.days?.[cur] || []).map(r => Object.fromEntries(COLUMNS.map((c, i) => [c, r[i]])));
