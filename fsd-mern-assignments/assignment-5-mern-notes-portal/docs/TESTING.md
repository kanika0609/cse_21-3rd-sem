# CampusNotes Testing Guide

CampusNotes uses layered checks: syntax validation, API integration smoke tests, client unit tests, a production build check, and manual end-to-end browser verification.

## 1. API smoke tests (44 checks)

`server/scripts/smoke-test.mjs` exercises the running API over HTTP. It creates temporary users and a note, verifies all flows, and cleans up the note.

| Area | Checks |
| --- | --- |
| Public API | health, root info, stats, unknown route 404 |
| Listing | search hit, search miss, pagination metadata, subject filter, semester filter, title sorting |
| Validation | invalid ID 400, missing note 404 |
| Auth | missing fields, short password, register, duplicate email, login, wrong password, protected `/me`, invalid token, missing token, second user |
| Upload | missing auth 401, missing file 400, non-PDF 400, PDF upload 201 |
| PDF serving | detail lookup, download PDF bytes, attachment disposition, inline disposition |
| Bookmarks | requires auth, add, toggle off, toggle back on, list bookmarks |
| Ownership | `/my` listing, metadata update, non-owner update 403, delete auth 401, non-owner delete 403, owner delete, post-delete 404 and cleanup checks |

Run against a local server:

```bash
cd server
npm start                         # terminal 1 (http://localhost:5000)
API_URL=http://localhost:5000 npm run smoke   # terminal 2
```

Run against the deployed API:

```bash
cd server
npm run smoke:live
```

The script exits non-zero if any check fails, so it can be used in CI.

## 2. Client unit tests (4 tests)

`client/tests/format.test.mjs` uses Node's built-in test runner to test `formatBytes`, `formatDate` and `formatNumber`.

```bash
cd client
npm test
```

## 3. Production build

```bash
cd client
VITE_API_URL=https://campusnotes-api.vercel.app npm run build
```

This validates that the React app compiles and bundles with the live API URL.

## 4. Manual browser verification

The following flows were verified in a browser on `https://campusnotes-web.vercel.app`:

1. Home page loads stats and notes from the live API with no console errors.
2. Search, filters, sorting and pagination update the notes grid.
3. Demo login (`demo@campusnotes.dev` / `demo1234`) returns to the app with the user menu visible.
4. Dashboard lists the three seeded notes for the demo user.
5. Note detail page renders metadata and inline PDF preview; download works.
6. Upload, bookmark and delete flows are covered by the smoke suite and local browser checks.

## 5. Continuous integration

`.github/workflows/ci.yml` runs on pushes and pull requests affecting `fsd-mern-assignments/`:

- syntax checks for Assignments 1–4 servers and Presence of Assignment 4 PDF files
- production build of the Assignment 4 React client
- 44-check API smoke suite for Assignment 5 using `mongodb-memory-server`
- client unit tests and production build for Assignment 5

## Latest results

| Check | Result |
| --- | --- |
| Local API smoke suite (in-memory MongoDB) | 44 passed, 0 failed |
| Live API smoke suite (`https://campusnotes-api.vercel.app`) | 44 passed, 0 failed |
| Client unit tests | 4 passed, 0 failed |
| Client production build | passed (Vite 6) |
| Live frontend + API availability | HTTP 200 |
