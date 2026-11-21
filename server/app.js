const express = require('express');
const { validateInquiry, serializeInquiry } = require('./inquiry.js');

function createApp({ store, rateLimiter, allowedOrigin }) {
  const app = express();

  app.use(express.json({ limit: '10kb' }));
  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', allowedOrigin || '*');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.get('/health', (req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/inquiry', async (req, res) => {
    const check = rateLimiter(req.ip || 'unknown');
    if (!check.allowed) {
      return res.status(429).json({ ok: false, error: 'Too many requests' });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const website = typeof body.website === 'string' ? body.website.trim() : '';
    if (website) {
      return res.json({ ok: true });
    }

    const result = validateInquiry(body);
    if (!result.ok) {
      return res.status(400).json({ ok: false, errors: result.errors });
    }

    try {
      await store.append(serializeInquiry(result.value));
      return res.json({ ok: true });
    } catch (err) {
      return res.status(500).json({ ok: false, error: 'Server error' });
    }
  });

  return app;
}

module.exports = { createApp };
