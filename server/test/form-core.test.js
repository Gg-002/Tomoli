const test = require('node:test');
const assert = require('node:assert/strict');
const { validateInquiry } = require('../../form-core.js');

test('validateInquiry accepts a complete valid submission and trims fields', () => {
  const result = validateInquiry({
    name: '  Jane Doe  ',
    email: ' jane@example.com ',
    phone: ' +86 123 ',
    message: '  I need 500 pieces.  '
  });

  assert.equal(result.ok, true);
  assert.deepEqual(result.value, {
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '+86 123',
    message: 'I need 500 pieces.'
  });
});

test('validateInquiry treats a blank phone as optional and returns an empty string', () => {
  const result = validateInquiry({
    name: 'A',
    email: 'a@b.com',
    phone: '   ',
    message: 'hello'
  });

  assert.equal(result.ok, true);
  assert.equal(result.value.phone, '');
});

test('validateInquiry rejects missing required fields', () => {
  const result = validateInquiry({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  assert.equal(result.ok, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ['email', 'message', 'name']);
  assert.equal(result.errors.name, 'name_required');
  assert.equal(result.errors.email, 'email_required');
  assert.equal(result.errors.message, 'message_required');
});

test('validateInquiry rejects a malformed email', () => {
  const result = validateInquiry({
    name: 'A',
    email: 'not-an-email',
    phone: '',
    message: 'hello'
  });

  assert.equal(result.ok, false);
  assert.equal(result.errors.email, 'email_invalid');
});

test('validateInquiry enforces maximum lengths', () => {
  const result = validateInquiry({
    name: 'x'.repeat(121),
    email: 'a@b.com',
    phone: '1'.repeat(41),
    message: 'y'.repeat(4001)
  });

  assert.equal(result.ok, false);
  assert.equal(result.errors.name, 'name_too_long');
  assert.equal(result.errors.phone, 'phone_too_long');
  assert.equal(result.errors.message, 'message_too_long');
});
