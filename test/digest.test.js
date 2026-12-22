import { test } from 'node:test';
import assert from 'node:assert';
import { digestWindow } from '../server/lib/digest.js';

process.env.TZ = 'UTC'; // same clock as AWS Lambda

test('summary day starts at midnight IST on a UTC server', () => {
  const { start } = digestWindow(new Date('2026-12-22T09:00:00+05:30'));
  assert.strictEqual(start.toISOString(), '2026-12-20T18:30:00.000Z'); // 21 Dec, 00:00 IST
});