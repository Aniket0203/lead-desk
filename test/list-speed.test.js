import { test } from 'node:test';
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../server/app.js';

test('lead list does not run queries per lead', async (t) => {
  const db = new DatabaseSync(':memory:');
  for (const f of readdirSync('server/migrations').sort()) {
    db.exec(readFileSync(`server/migrations/${f}`, 'utf8'));
  }
  db.exec(`
    INSERT INTO users (id, name, email, role, team) VALUES (1, 'A', 'a@x.com', 'admin', 'sales');
    INSERT INTO leads (name, email, message, owner_id) VALUES
      ('L1','1@x.com','hi',1), ('L2','2@x.com','hi',1), ('L3','3@x.com','hi',1);
  `);
  let queries = 0;
  const counted = { prepare: (sql) => { queries += 1; return db.prepare(sql); } };
  const server = createApp({ db: counted, mailer: {} }).listen(0);
  t.after(() => server.close());

  const res = await fetch(`http://localhost:${server.address().port}/api/leads`, {
    headers: { 'x-user-id': '1' },
  });
  const leads = await res.json();

  assert.strictEqual(leads.length, 3);
  assert.strictEqual(leads[0].owner_name, 'A');
  assert.strictEqual(queries, 2); // one for the user, one for the list
});