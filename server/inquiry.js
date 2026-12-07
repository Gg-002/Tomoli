const crypto = require('node:crypto');
const { validateInquiry } = require('../form-core.js');

function serializeInquiry(value) {
  return {
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    name: value.name,
    email: value.email,
    phone: value.phone,
    message: value.message
  };
}

module.exports = { serializeInquiry, validateInquiry };
