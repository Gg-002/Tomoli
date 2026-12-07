const test = require('node:test');
const assert = require('node:assert/strict');
const { createRateLimiter } = require('../rateLimit.js');

test('allows up to max requests then blocks the next one', () => {
  let now = 0;
  const limiter = createRateLimiter({
    windowMs: 1000,
    max: 2,
    now: () => now
  });

  assert.equal(limiter('1.1.1.1').allowed, true);
  assert.equal(limiter('1.1.1.1').allowed, true);

  const blocked = limiter('1.1.1.1');
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterMs > 0);
});

test('resets the window after it elapses', () => {
  let now = 0;
  const limiter = createRateLimiter({
    windowMs: 1000,
    max: 1,
    now: () => now
  });

  assert.equal(limiter('1.1.1.1').allowed, true);
  assert.equal(limiter('1.1.1.1').allowed, false);

  now = 1001;
  assert.equal(limiter('1.1.1.1').allowed, true);
});
