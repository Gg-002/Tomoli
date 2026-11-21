const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createStore } = require('../store.js');

test('append writes one JSON object per line and creates the parent directory', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tomoli-store-'));
  const file = path.join(dir, 'nested', 'inquiries.jsonl');
  const store = createStore(file);

  await store.append({
    id: '1',
    receivedAt: new Date().toISOString(),
    name: 'A',
    email: 'a@b.com',
    phone: '',
    message: 'hi'
  });

  const text = await fs.readFile(file, 'utf8');
  const lines = text.trim().split('\n');
  assert.equal(lines.length, 1);
  assert.equal(JSON.parse(lines[0]).name, 'A');

  await fs.rm(dir, { recursive: true, force: true });
});

test('append writes multiple records in order', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tomoli-store-'));
  const file = path.join(dir, 'inquiries.jsonl');
  const store = createStore(file);

  await store.append({ id: '1', receivedAt: 'x', name: 'A' });
  await store.append({ id: '2', receivedAt: 'y', name: 'B' });

  const text = await fs.readFile(file, 'utf8');
  const lines = text.trim().split('\n');
  assert.equal(lines.length, 2);
  assert.equal(JSON.parse(lines[1]).name, 'B');

  await fs.rm(dir, { recursive: true, force: true });
});
