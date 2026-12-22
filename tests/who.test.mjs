import test from 'node:test'; import assert from 'node:assert/strict';
import { groups, since, siteOf, sites, who, works } from '../argus/who.js';
const now = new Date('2026-12-22T10:00:00Z'), group = (id, name, count) => ({ key: 'https://openalex.org/' + id, key_display_name: name, count });

test('five calendar years count, the running one included', () => { assert.equal(since(now), '2022-01-01'); });
test('groups: a single paper, an unknown author and more than six are left out', () => {
  assert.deepEqual(groups({ group_by: [group('A1', 'One Author', 7), group('A2', 'Two Author', 1), { key: 'unknown', key_display_name: 'unknown', count: 90 }] }), [{ id: 'A1', name: 'One Author', n: 7 }]); assert.equal(groups({ group_by: Array.from({ length: 20 }, (_, i) => group('I' + i, 'x', 5)) }).length, 6); assert.deepEqual(groups(null), []);
});
test('sites: a page of one’s own on a shared host counts by itself, and one story is not a source', () => {
  assert.deepEqual(['https://www.example.org/a', 'https://github.com/acme/tool', 'https://github.com/', 'https://medium.com/@someone/post', 'javascript:alert(1)', 'nonsense'].map(siteOf), ['example.org', 'github.com/acme', 'github.com', 'medium.com/@someone', '', '']);
  const s = (url, points) => ({ url, points }); assert.deepEqual(sites([s('https://a.test/1', 5), s('https://b.test/1', 9), s('https://www.a.test/2', 1), s('https://b.test/2', 9), s('https://c.test/', 900), { points: 3 }, s('https://b.test/3', null)]), [{ id: 'b.test', name: 'b.test', n: 3, points: 18 }, { id: 'a.test', name: 'a.test', n: 2, points: 6 }]); assert.deepEqual(sites(undefined), []);
});
const reply = (body, status = 200) => ({ ok: status < 400, status, url: '', json: async () => body, text: async () => JSON.stringify(body) });
test('the four lists: where people work is added, and a source that fails does not stop the others', async () => {
  const asked = [], fetcher = async url => { const u = new URL(url); asked.push(u); if (u.host === 'hn.algolia.com') return reply({}, 503); if (u.pathname === '/authors') return reply({ results: [{ id: 'https://openalex.org/A1', orcid: 'https://orcid.org/0000-0000-0000-000X', last_known_institutions: [{ display_name: 'Sample University' }] }, { id: 'https://openalex.org/A2', orcid: 'javascript:alert(1)', last_known_institutions: null }] });
    const by = u.searchParams.get('group_by'); return reply({ meta: { count: 40 }, group_by: by.includes('author.id') ? [group('A1', 'One Author', 7), group('A2', 'Two Author', 3)] : by.includes('institutions') ? [group('I9', 'Sample University', 4)] : [] }); };
  const r = await who(' vector "database", new|old ', { now, fetcher }); assert.deepEqual(r.people, { of: 40, rows: [{ id: 'A1', name: 'One Author', n: 7, at: 'Sample University', orcid: 'https://orcid.org/0000-0000-0000-000X' }, { id: 'A2', name: 'Two Author', n: 3, at: '', orcid: '' }] }); assert.equal(r.places.rows[0].n, 4); assert.deepEqual(r.journals.rows, []); assert.ok(r.sites.error);
  assert.equal(asked[0].searchParams.get('filter'), 'title_and_abstract.search:"vector database new old",from_publication_date:2022-01-01', 'the phrase cannot add a filter of its own'); assert.deepEqual(await who('  "" ', { fetcher }), {});
  assert.equal((await who('x', { now, fetcher: async url => (url.includes('/authors') ? reply({}, 500) : fetcher(url)) })).people.rows[0].at, '', 'without the second answer the names still stand');
});
test('what one of them wrote', async () => {
  let asked; const fetcher = async url => { asked = new URL(url); return reply({ meta: { count: 7 }, results: [{ id: 'https://openalex.org/W1', doi: null, title: 'A paper', publication_date: '2026-01-02', cited_by_count: 3 }, { id: 'https://openalex.org/W2', title: null }] }); };
  assert.deepEqual(await works('vector database', 'people', 'A1', { now, fetcher }), { of: 7, rows: [{ title: 'A paper', url: 'https://openalex.org/W1', date: '2026-01-02', cited: 3 }] }); assert.ok(asked.searchParams.get('filter').endsWith(',authorships.author.id:A1')); assert.equal((await works('x', 'people', 'A1|A2', { now, fetcher })).error, 'bad_response'); assert.equal((await works('x', 'sites', 'A1', { now, fetcher })).error, 'bad_response');
});
