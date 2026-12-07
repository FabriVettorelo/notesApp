# Backend

NestJS REST API, layered as Controllers → Services → Repositories, using Prisma
(SQLite) as the ORM/database.

See the [root README](../README.md) for setup, versions, and the one-command run
script.

## API

Base URL: `http://localhost:3000/api`

### Auth

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/auth/login` | `{ email, password }` → `{ accessToken, email }`. Checked against a single hardcoded demo user (`AUTH_DEMO_EMAIL`/`AUTH_DEMO_PASSWORD` in `.env`) |
| `GET` | `/auth/me` | Returns the decoded JWT payload for the current token (requires `Authorization: Bearer <token>`) |

`/notes` and `/tags` require `Authorization: Bearer <token>` — a request
without a valid, unexpired token gets `401 Unauthorized`. See the root
[README](../README.md) for the demo credentials.

### Notes (Phase 1)

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/notes` | Create a note (`{ title, content, categories?: string[] }`) |
| `GET` | `/notes` | List all notes. Filter with `?archived=false\|true` and/or `?category=<name>` |
| `GET` | `/notes/:id` | Get a single note |
| `PATCH` | `/notes/:id` | Edit title/content/categories (`categories` fully replaces the note's tags) |
| `PATCH` | `/notes/:id/archive` | Archive a note |
| `PATCH` | `/notes/:id/unarchive` | Unarchive a note |
| `DELETE` | `/notes/:id` | Delete a note |

A note's response always includes `tags: { id, name }[]`.

### Tags (Phase 2)

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/tags` | List all tags currently in use |

Tags are created implicitly: sending a new category name in `categories` on
create/update creates the `Tag` row if it doesn't exist yet (`connectOrCreate`).
There's no direct tag-delete endpoint — untagging a note just removes the
relation; unused tags stay listed (harmless, matches the "add/remove categories
to notes" user story, not "manage a tag catalog").

## Tests

```bash
npm test        # unit tests
npm run test:e2e # end-to-end tests (boots the app, hits real routes)
```

A small suite covering the parts most worth protecting:

- `src/notes/notes.service.spec.ts` — the service against a mocked repository:
  filters are passed through, a missing note raises `NotFoundException`,
  archiving flips the flag, and a delete is never issued for a note that
  doesn't exist.
- `test/auth.e2e-spec.ts` — the login endpoint (wrong password → 401, valid
  credentials → token) and the guard on `/notes` (no token → 401, valid token → 200).
- `src/app.controller.spec.ts` / `test/app.e2e-spec.ts` — the root status endpoint.

The e2e suite only reads from the database, so it doesn't touch existing data.

## Scripts

- `npm run start:dev` — start in watch mode
- `npm run build` — compile to `dist/`
- `npm run start:prod` — run the compiled build
- `npx prisma studio` — browse the SQLite database
- `npx prisma migrate dev --name <name>` — create/apply a new migration
