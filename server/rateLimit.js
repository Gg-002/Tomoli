function createRateLimiter({ windowMs, max, now = Date.now }) {
  const hits = new Map();

  return function check(key) {
    const current = now();
    const fresh = (hits.get(key) || []).filter(t => current - t < windowMs);

    if (fresh.length >= max) {
      const retryAfterMs = windowMs - (current - fresh[0]);
      hits.set(key, fresh);
      return { allowed: false, retryAfterMs };
    }

    fresh.push(current);
    hits.set(key, fresh);
    return { allowed: true, retryAfterMs: 0 };
  };
}

module.exports = { createRateLimiter };
