const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { createApp } = require('../app.js');
const { createStore } = require('../store.js');
const { createRateLimiter } = require('../rateLimit.js');

async function withServer({ rateLimiter } = {}, fn) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'tomoli-app-'));
  const dataFile = path.join(dir, 'inquiries.db');
  const store = createStore(dataFile);
  const app = createApp({
    store,
    rateLimiter: rateLimiter || createRateLimiter({ windowMs: 60000, max: 100, now: Date.now }),
    allowedOrigin: '*'
  });
  const server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  try {
    await fn(base, store, dataFile, dir);
  } finally {
    await new Promise(resolve => server.close(resolve));
    store.close();
    await fs.rm(dir, { recursive: true, force: true });
  }
}

function queryInquiries(file) {
  const db = new DatabaseSync(file);
  const rows = db.prepare('SELECT * FROM inquiries').all();
  db.close();
  return rows;
}

test('GET /health returns ok', async () => {
  await withServer({}, async (base) => {
    const res = await fetch(`${base}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  });
});

test('POST /api/inquiry stores a valid submission', async () => {
  await withServer({}, async (base, store, dataFile) => {
    const res = await fetch(`${base}/api/inquiry`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'jane@example.com',
        phone: '+86 123',
        message: 'Need 500 pieces.',
        website: ''
      })
    });

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });

    const rows = queryInquiries(dataFile);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, 'Jane Doe');
    assert.equal(rows[0].email, 'jane@example.com');
  });
});

test('POST /api/inquiry rejects invalid input and does not store it', async () => {
  await withServer({}, async (base, store, dataFile) => {
    const res = await fetch(`${base}/api/inquiry`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: '',
        email: 'bad-email',
        phone: '',
        message: '',
        website: ''
      })
    });

    assert.equal(res.status, 400);
    const json = await res.json();
    assert.equal(json.ok, false);
    assert.deepEqual(Object.keys(json.errors).sort(), ['email', 'message', 'name']);
    assert.equal(queryInquiries(dataFile).length, 0);
  });
});

test('POST /api/inquiry returns success for a honeypot submission without storing it', async () => {
  await withServer({}, async (base, store, dataFile) => {
    const res = await fetch(`${base}/api/inquiry`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot',
        email: 'bot@example.com',
        phone: '',
        message: 'spam',
        website: 'spam.example.com'
      })
    });

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
    assert.equal(queryInquiries(dataFile).length, 0);
  });
});

test('POST /api/inquiry returns 429 when the rate limiter blocks the request', async () => {
  const rateLimiter = () => ({ allowed: false, retryAfterMs: 1000 });

  await withServer({ rateLimiter }, async (base, store, dataFile) => {
    const res = await fetch(`${base}/api/inquiry`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Doe',
        email: 'jane@example.com',
        phone: '',
        message: 'hello',
        website: ''
      })
    });

    assert.equal(res.status, 429);
    assert.deepEqual(await res.json(), { ok: false, error: 'Too many requests' });
    assert.equal(queryInquiries(dataFile).length, 0);
  });
});

test('OPTIONS /api/inquiry returns CORS headers', async () => {
  await withServer({}, async (base) => {
    const res = await fetch(`${base}/api/inquiry`, { method: 'OPTIONS' });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    assert.match(res.headers.get('access-control-allow-methods'), /POST/);
  });
});
