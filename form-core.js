(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TomoliForm = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function validateInquiry(input) {
    const data = input && typeof input === 'object' ? input : {};
    const errors = {};

    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const email = typeof data.email === 'string' ? data.email.trim() : '';
    const phone = typeof data.phone === 'string' ? data.phone.trim() : '';
    const message = typeof data.message === 'string' ? data.message.trim() : '';

    if (!name) {
      errors.name = 'name_required';
    } else if (name.length > 120) {
      errors.name = 'name_too_long';
    }

    if (!email) {
      errors.email = 'email_required';
    } else if (email.length > 254 || !EMAIL_RE.test(email)) {
      errors.email = 'email_invalid';
    }

    if (phone && phone.length > 40) {
      errors.phone = 'phone_too_long';
    }

    if (!message) {
      errors.message = 'message_required';
    } else if (message.length > 4000) {
      errors.message = 'message_too_long';
    }

    if (Object.keys(errors).length) {
      return { ok: false, errors };
    }

    return { ok: true, value: { name, email, phone, message } };
  }

  return { validateInquiry };
}));
