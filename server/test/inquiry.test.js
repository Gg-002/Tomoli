const test = require('node:test');
const assert = require('node:assert/strict');
const { serializeInquiry } = require('../inquiry.js');

test('serializeInquiry adds id and receivedAt and preserves submitted fields', () => {
  const record = serializeInquiry({
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '',
    message: 'hello'
  });

  assert.equal(record.name, 'Jane Doe');
  assert.equal(record.email, 'jane@example.com');
  assert.equal(record.phone, '');
  assert.equal(record.message, 'hello');
  assert.ok(record.id);
  assert.ok(record.receivedAt);
  assert.ok(!Number.isNaN(Date.parse(record.receivedAt)));
});
