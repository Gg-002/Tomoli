# Contact Form Implementation Design

Date: 2026-11-21

## Goal

Make the existing static contact form (`contact.html`) actually send inquiries to a
self-hosted backend, validate input, protect against basic spam, and store submissions
to a file on the server. The frontend remains a static site; the backend is a small
Node.js + Express service living in this repository under `server/`.

## Non-goals

- No file uploads (the current form has no attachment field).
- No CAPTCHA integration (requires external keys; can be added later).
- No email delivery (submissions are stored to a file; email can be added later).
- No database. Storage uses an append-only JSON Lines file.

## Architecture

```
Browser (contact.html + script.js)
  -> POST /api/inquiry (JSON)
  -> Express server (server/server.js)
  -> validate + spam checks
  -> append JSON line to server/data/inquiries.jsonl
  -> { ok: true } or { ok: false, error }
```

The Express backend runs separately from the static site. In production the static site
is served by any static host, and the backend runs on a server with a public URL. The
frontend is configured with `SITE_CONFIG.formEndpoint` pointing at that URL.

## Backend

Location: `server/`

Files:

- `server/package.json` — declares Express and the start/test scripts.
- `server/server.js` — HTTP app and server bootstrap.
- `server/app.js` — Express app factory (separated for testability).
- `server/inquiry.js` — pure validation and serialization logic.
- `server/store.js` — append-only JSON Lines storage.
- `server/data/.gitkeep` — ensures the data directory exists.

### Endpoints

`GET /health`

- Returns `200 { ok: true }` for liveness checks.

`POST /api/inquiry`

Request body (JSON):

```json
{
  "name": "string",
  "email": "string",
  "phone": "string or empty",
  "message": "string",
  "website": "string or empty"
}
```

Validation rules:

- `name`: required, trimmed, 1-120 characters.
- `email`: required, trimmed, valid email format, max 254 characters.
- `phone`: optional; when present, trimmed, max 40 characters.
- `message`: required, trimmed, 1-4000 characters.
- `website`: honeypot field; must be empty. If non-empty, the server responds
  `200 { ok: true }` without storing anything, so bots are not alerted.

Spam protection:

- Honeypot field (`website`) as above.
- In-memory rate limit by client IP: at most 5 accepted submissions per 10 minutes.
  Rejected requests return `429 { ok: false, error: "Too many requests" }`.

Storage:

- Each accepted submission is serialized to one JSON line and appended to
  `server/data/inquiries.jsonl`.
- Stored fields: `id`, `receivedAt`, `name`, `email`, `phone`, `message`.

Configuration (environment variables, with defaults):

- `PORT` (default `8787`)
- `ALLOWED_ORIGIN` (default `*` for local development)
- `DATA_FILE` (default `server/data/inquiries.jsonl`)

CORS:

- `OPTIONS` and normal responses include CORS headers based on `ALLOWED_ORIGIN`.
- In production `ALLOWED_ORIGIN` must be set to the exact frontend origin.

## Frontend

Files:

- `form-core.js` — UMD module with pure `validateInquiry` logic, loadable in both
  browser and Node so the same validation can be tested in Node.
- `script.js` — `SITE_CONFIG.formEndpoint` plus rewritten `initForms()`.
- `contact.html` — adds the honeypot field, a status element, loads `form-core.js`,
  and replaces the demo notice with a real status message.

### `SITE_CONFIG`

```js
const SITE_CONFIG = {
  whatsappNumber: '16047679938',
  whatsappMessage: "Hello\nCan we help you?",
  formEndpoint: ''  // set to e.g. https://api.example.com/api/inquiry
};
```

If `formEndpoint` is empty, `initForms()` does not send requests and shows a
configuration error instead.

### `initForms()` behavior

For every `.inquiry-form`:

1. Attach a `submit` handler (prevent default).
2. Read `name`, `email`, `phone`, `message`, and the hidden `website` field.
3. Run client-side validation using `TomoliForm.validateInquiry`.
4. Show inline field errors and focus the first invalid field if validation fails.
5. Disable the submit button, show "sending" state.
6. POST JSON to `SITE_CONFIG.formEndpoint`.
7. On success, show the success message and reset the form.
8. On failure, show the error message and re-enable the button.

Client and server validation rules are identical.

## Internationalization

All new or changed user-facing strings are added to all seven language blocks in
`script.js`: `en`, `id`, `th`, `ru`, `ar`, `zh-TW`, `tl`.

New keys:

- `contact.form.sending`
- `contact.form.success`
- `contact.form.error`
- `contact.form.config_error`
- `contact.form.name_required`
- `contact.form.email_required`
- `contact.form.email_invalid`
- `contact.form.message_required`

Changed:

- `contact.form.note` no longer says the form is a demo.

## Testing

Backend and shared validation logic use Node's built-in `node:test` runner.

Test files:

- `server/test/inquiry.test.js` — validation and serialization.
- `server/test/store.test.js` — append-only storage behavior.
- `server/test/app.test.js` — HTTP endpoints, CORS, honeypot, and rate limiting.

Frontend verification:

- `form-core.js` validation is tested with `node:test`.
- End-to-end: start the Express server and the static site, then submit a real request
  with `curl` and confirm the inquiry appears in the JSON Lines file.

## Acceptance criteria

- A valid submission is stored in `server/data/inquiries.jsonl`.
- Invalid submissions are rejected without being stored.
- A honeypot submission returns success but is not stored.
- More than 5 submissions from one IP within 10 minutes are rejected with `429`.
- The frontend shows success/error states and does not submit when `formEndpoint` is
  empty.
- All tests pass and the end-to-end flow is verified locally.
