import { test } from 'node:test';
import assert from 'node:assert';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const dir = 'server/migrations';

test('old notes are copied to content', () => {
  const db = new DatabaseSync(':memory:');
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  const run = (list) => list.forEach((f) => db.exec(readFileSync(`${dir}/${f}`, 'utf8')));

  run(files.slice(0, 2)); // 001, 002
  db.exec(`
    INSERT INTO users (id, name, email, role, team) VALUES (1, 'A', 'a@x.com', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'L', 'l@x.com', 'hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'old note');
  `);
  run(files.slice(2)); // 003 onwards

  assert.strictEqual(db.prepare('SELECT content FROM notes').get().content, 'old note');
});