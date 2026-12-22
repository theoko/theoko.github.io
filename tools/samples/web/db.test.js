const test = require('node:test'), assert = require('node:assert'), { Client } = require('pg'), { createClient } = require('redis');
test('postgres and redis answer', async () => {
  const pg = new Client({ connectionString: process.env.DATABASE_URL }); await pg.connect(); assert.equal((await pg.query('select 1 as n')).rows[0].n, 1); await pg.end();
  const r = createClient({ url: process.env.REDIS_URL }); await r.connect(); assert.equal(await r.ping(), 'PONG'); await r.quit();
});
