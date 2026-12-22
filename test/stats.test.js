import { test } from 'node:test';
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../server/app.js';

test('every server copy shows the same leads today', async (t) => {
  const db = new DatabaseSync(':memory:');
  for (const f of readdirSync('server/migrations').sort()) {
    db.exec(readFileSync(`server/migrations/${f}`, 'utf8'));
  }
  const mailer = { send: async () => {} };
  const start = () => {
    const server = createApp({ db, mailer }).listen(0);
    t.after(() => server.close());
    return `http://localhost:${server.address().port}`;
  };
  const first = start();
  const second = start();

  await fetch(`${first}/api/leads`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'a@x.com', message: 'hi' }),
  });

  const stats = await (await fetch(`${second}/api/stats`)).json();
  assert.strictEqual(stats.leadsToday, 1);
});