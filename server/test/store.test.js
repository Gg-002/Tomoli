const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { createStore } = require('../store.js');

function queryRows(file) {
  const db = new DatabaseSync(file);
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY receivedAt').all();
  db.close();
  return rows;
}

test('insert stores a record in a SQLite table and creates the parent directory', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tomoli-store-'));
  const file = path.join(dir, 'nested', 'inquiries.db');
  const store = createStore(file);

  await store.insert({
    id: '1',
    receivedAt: '2026-11-22T00:00:00.000Z',
    name: 'A',
    email: 'a@b.com',
    phone: '',
    message: 'hi'
  });
  store.close();

  const rows = queryRows(file);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, 'A');
  assert.equal(rows[0].email, 'a@b.com');

  await fs.rm(dir, { recursive: true, force: true });
});

test('insert stores multiple records in order', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tomoli-store-'));
  const file = path.join(dir, 'inquiries.db');
  const store = createStore(file);

  await store.insert({
    id: '1',
    receivedAt: '2026-11-22T00:00:00.000Z',
    name: 'A',
    email: 'a@b.com',
    phone: '',
    message: 'one'
  });
  await store.insert({
    id: '2',
    receivedAt: '2026-11-22T00:00:01.000Z',
    name: 'B',
    email: 'b@b.com',
    phone: '',
    message: 'two'
  });
  store.close();

  const rows = queryRows(file);
  assert.equal(rows.length, 2);
  assert.equal(rows[1].name, 'B');

  await fs.rm(dir, { recursive: true, force: true });
});
