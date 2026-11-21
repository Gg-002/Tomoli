const path = require('node:path');
const { createApp } = require('./app.js');
const { createStore } = require('./store.js');
const { createRateLimiter } = require('./rateLimit.js');

const port = Number(process.env.PORT) || 8787;
const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
const dataFile = process.env.DATA_FILE || path.join(__dirname, 'data', 'inquiries.jsonl');

const store = createStore(dataFile);
const rateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 5,
  now: Date.now
});
const app = createApp({ store, rateLimiter, allowedOrigin });

app.listen(port, () => {
  console.log(`TOMOLI contact server listening on http://localhost:${port}`);
});
