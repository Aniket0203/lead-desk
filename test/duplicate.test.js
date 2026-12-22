import { test } from 'node:test';
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../server/app.js';

test('sending the same form twice makes one lead and one email', async (t) => {
  const db = new DatabaseSync(':memory:');
  for (const f of readdirSync('server/migrations').sort()) {
    db.exec(readFileSync(`server/migrations/${f}`, 'utf8'));
  }
  let emails = 0;
  const mailer = { send: async () => { emails += 1; } };
  const server = createApp({ db, mailer }).listen(0);
  t.after(() => server.close());

  const send = () => fetch(`http://localhost:${server.address().port}/api/leads`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'a@x.com', message: 'hi', submission_id: 'abc' }),
  });
  await Promise.all([send(), send()]);

  assert.strictEqual(db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.strictEqual(emails, 1);
});