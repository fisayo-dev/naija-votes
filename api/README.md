# NaijaVotes API

Express 5 + TypeScript, Drizzle on Neon, socket.io for live results, Arcjet for bot detection and rate limits, Sentry for errors.

## Setup

```bash
cp .env.example .env      # fill in values (see below)
npm install
npm run db:migrate        # apply drizzle/ to the DATABASE_URL in .env
npm run db:seed           # load elections + candidates from ../frontend/src/data/elections.json
npm run dev               # http://localhost:4000
```

Set `INTERNAL_API_KEY` to the same value in `api/.env` and `frontend/.env.local`, and `NEXT_PUBLIC_API_URL=http://localhost:4000` in the frontend.

## Schema changes

1. Edit `src/db/schema/*`.
2. `npm run db:generate` and commit the new file in `drizzle/`.
3. Pushing or merging to `main` runs `.github/workflows/api-migrate.yml` against production. To migrate the development database, run that workflow by hand and pick `development`.

Create two GitHub environments, `production` and `development`, each with a `DATABASE_URL` secret. CI fails if the schema changes without a committed migration.

## API (`/v1`)

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/auth/signup` | – | `{ firstName, lastName, email, password }` → `{ token, user }` |
| POST | `/auth/login` | – | `{ email, password }` → `{ token, user }` |
| GET | `/auth/me` | Bearer | `{ user }` |
| POST | `/auth/logout` | Bearer | revokes the session |
| POST | `/verification/session` | Bearer | starts a Didit session → `{ url }` |
| POST | `/verification/complete` | Bearer | `{ sessionId }` → `{ status, reason?, state? }` |
| POST | `/verification/webhook` | Didit signature | Didit status webhooks |
| POST | `/votes` | Bearer | `{ electionId, candidateId }` |
| GET | `/elections` | – | `?cursor&type&q`, at most 20 per page |
| GET | `/elections/:id` | – | |
| GET | `/elections/:id/candidates` | – | `?cursor`, at most 20 per page |
| GET | `/elections/:id/tally` | – | live tally |

Socket.io namespace `/results`: emit `results:subscribe` / `results:unsubscribe` with `{ electionId }`, receive `results:tally`.

Errors are always `{ error: { message, fields? } }`.

## Security notes

- Passwords: Argon2id. Sessions: random 256-bit tokens, stored only as SHA-256 hashes, revocable, 7-day expiry.
- One vote per voter per race is enforced by a unique constraint, not just app logic.
- One voter's card per account: the document number is stored only as an HMAC (`IDENTITY_SECRET`) with a unique constraint.
- Verification results are always re-fetched from Didit server-side; the redirect's query string and webhook body are never trusted on their own.
- Arcjet: Shield + bot detection on every route group, per-IP limits, per-IP+email limits on auth, per-user limits on votes/verification, disposable-email blocking on signup, socket handshakes checked too. It fails open if Arcjet is unreachable.
- The frontend calls this API from its server, so it forwards the visitor's IP and user agent. Those headers are trusted only with `INTERNAL_API_KEY`.
