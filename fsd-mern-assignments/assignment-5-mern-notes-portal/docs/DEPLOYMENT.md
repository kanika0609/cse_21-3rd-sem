# CampusNotes Deployment Guide

## Live deployment

| Component | Vercel project | Production URL |
| --- | --- | --- |
| React frontend | `campusnotes-web` | https://campusnotes-web.vercel.app |
| Express API | `campusnotes-api` | https://campusnotes-api.vercel.app |

The GitHub repository is https://github.com/kanika0609/cse_21-3rd-sem and the project lives in `fsd-mern-assignments/assignment-5-mern-notes-portal`.

## Deploying the API

```bash
cd server
vercel deploy --prod --yes --project campusnotes-api
```

Relevant files:

- `server/vercel.json` – rewrites all paths to `api/index.js` and configures the function (60s max duration, 1024 MB memory, includes `src/**`).
- `server/api/index.js` – serverless entry that exports the Express app.
- `server/src/config/db.js` – connects to `MONGODB_URI` when set; otherwise on Vercel starts `mongodb-memory-server` and seeds demo data.

Environment variables (optional in Vercel):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string for persistent storage |
| `JWT_SECRET` | Secret for signing tokens; set a strong value in production |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `USE_MEMORY_DB` | Set `true` to force in-memory MongoDB |

After deploying, verify:

```bash
curl https://campusnotes-api.vercel.app/api/health
cd server && npm run smoke:live
```

## Deploying the frontend

`VITE_API_URL` is baked into the Vite build, so pass it as a build-time variable:

```bash
cd client
VITE_API_URL=https://campusnotes-api.vercel.app vercel deploy --prod --yes --project campusnotes-web
```

`client/vercel.json` rewrites non-asset routes to `/index.html` so React Router routes such as `/notes/:id`, `/dashboard` and `/upload` work on refresh.

Verify:

- open https://campusnotes-web.vercel.app
- confirm notes load from the live API
- sign in with `demo@campusnotes.dev` / `demo1234`
- open `/dashboard` and a note detail page
- hard-refresh a nested route such as `/login` to confirm SPA rewrites

## Serverless demo data behaviour

When no `MONGODB_URI` is configured on Vercel, each serverless instance starts its own in-memory MongoDB and seeds:

- user `demo@campusnotes.dev` / `demo1234` (deterministic ID `65f000000000000000000001`)
- notes `65f000000000000000000101`, `...0102`, `...0103`

Because in-memory data resets on cold starts, newly uploaded notes or bookmarks may not persist across different instances/cold starts. This is intentional for a zero-configuration classroom demo. To make data persistent:

1. Create a free MongoDB Atlas cluster.
2. Add `MONGODB_URI` to the Vercel `campusnotes-api` project environment variables.
3. Redeploy the API; the server will use Atlas instead of the memory server and seed only when the database is empty.

## CI/CD

`.github/workflows/ci.yml` runs syntax checks, Assignment 4 client build, Assignment 5 API smoke tests with in-memory MongoDB, and Assignment 5 client unit tests/build on every push or pull request touching `fsd-mern-assignments/`.
