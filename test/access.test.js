import { test } from 'node:test';
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../server/app.js';

test('manager cannot see or change another team\'s leads', async (t) => {
  const db = new DatabaseSync(':memory:');
  for (const f of readdirSync('server/migrations').sort()) {
    db.exec(readFileSync(`server/migrations/${f}`, 'utf8'));
  }
  db.exec(`
    INSERT INTO users (id, name, email, role, team) VALUES (1, 'R', 'r@x.com', 'manager', 'sales');
    INSERT INTO leads (id, name, email, message, team) VALUES
      (1, 'S', 's@x.com', 'hi', 'sales'), (2, 'Acc', 'a@x.com', 'hi', 'accounts');
  `);
  const server = createApp({ db, mailer: {} }).listen(0);
  t.after(() => server.close());
  const url = `http://localhost:${server.address().port}/api/leads`;
  const headers = { 'x-user-id': '1', 'content-type': 'application/json' };

  const list = await (await fetch(url, { headers })).json();
  assert.deepStrictEqual(list.map((l) => l.id), [1]);

  assert.strictEqual((await fetch(`${url}/2`, { headers })).status, 404);

  const note = await fetch(`${url}/2/notes`, { method: 'POST', headers, body: '{"text":"x"}' });
  assert.strictEqual(note.status, 404);
});