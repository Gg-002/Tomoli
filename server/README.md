# TOMOLI Contact Form Backend

Small Node.js + Express service that receives the `contact.html` inquiry form and
stores each submission as a JSON line in a file.

## Run locally

```bash
cd server
npm install
npm start
```

The server listens on `http://localhost:8787`.

## Endpoints

- `GET /health` — liveness check.
- `POST /api/inquiry` — accepts JSON:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+86 123",
  "message": "Please quote 500 units.",
  "website": ""
}
```

`website` is a honeypot field and must be empty for a real submission.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8787` | Server port |
| `ALLOWED_ORIGIN` | `*` | CORS origin for the static frontend |
| `DATA_FILE` | `server/data/inquiries.jsonl` | Where submissions are appended |

Example for production:

```bash
PORT=8787 \
ALLOWED_ORIGIN=https://Gg-002.github.io \
DATA_FILE=/var/lib/tomoli/inquiries.jsonl \
npm start
```

## Tests

```bash
cd server
npm test
```

The rate limit is set to 5 accepted submissions per client IP per 10 minutes.
