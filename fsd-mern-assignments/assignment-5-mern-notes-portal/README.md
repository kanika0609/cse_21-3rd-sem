# CampusNotes – MERN Notes Portal

Final MERN Stack Project for the Full Stack Development (FSD) course. CampusNotes is a full-stack study-notes portal where students can browse, search, preview, bookmark, download and upload PDF notes.

**Submitted by:** Kanika Singh

## Live deployment

| Service | URL |
| --- | --- |
| **Live frontend (React + Vite)** | https://campusnotes-web.vercel.app |
| **Live backend API (Express on Vercel)** | https://campusnotes-api.vercel.app |
| **API health check** | https://campusnotes-api.vercel.app/api/health |
| **GitHub repository** | https://github.com/kanika0609/cse_21-3rd-sem |
| **Project folder** | [`fsd-mern-assignments/assignment-5-mern-notes-portal`](https://github.com/kanika0609/cse_21-3rd-sem/tree/main/fsd-mern-assignments/assignment-5-mern-notes-portal) |

### Demo account

| Email | Password |
| --- | --- |
| `demo@campusnotes.dev` | `demo1234` |

The demo account and three sample notes (`FSD Node.js Notes`, `React Fundamentals`, `JavaScript Essentials`) are seeded automatically when the server starts.

## Screenshots

| Home | Notes library |
| --- | --- |
| ![Home page](docs/screenshots/home.png) | ![Notes library](docs/screenshots/notes-library.png) |

| Note detail and PDF preview | Login |
| --- | --- |
| ![Note detail](docs/screenshots/note-detail.png) | ![Login](docs/screenshots/login.png) |

![Dashboard](docs/screenshots/dashboard.png)

## Features

- **Authentication:** Register and login with JWT; passwords hashed with bcrypt; protected routes for upload and dashboard.
- **Notes library:** Paginated grid of notes with search, subject filter, semester filter and sorting (newest, most downloaded, title, oldest).
- **PDF preview and download:** Notes are stored as PDF buffers in MongoDB and streamed inline for preview or as an attachment for download.
- **Upload with validation:** PDF-only uploads up to 5 MB with title, subject, semester, description and tags; drag-and-drop or file picker.
- **Bookmarks:** Logged-in users can bookmark/unbookmark notes and view all bookmarks from the dashboard.
- **Dashboard:** Shows upload count, total downloads and bookmarks with tabs for "My uploads" and "Bookmarks"; owners can delete their notes.
- **Portal statistics:** Live counts of notes, downloads, subjects and views.
- **UX details:** Responsive layout, loading skeletons, empty/error states, mobile navigation and accessible focus states.
- **Serverless-ready API:** Express API deployed as a Vercel serverless function with health check and smoke-test suite.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite 6, React Router 6, Lucide icons, custom CSS |
| Backend | Node.js, Express 4, Mongoose 8, JWT, bcryptjs, Multer, Helmet, CORS, express-rate-limit |
| Database | MongoDB (local MongoDB or MongoDB Atlas via `MONGODB_URI`) |
| Deployment | Vercel (frontend static SPA + backend serverless function) |

## Project structure

```text
assignment-5-mern-notes-portal/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/                # Fetch client + download URL helper
│   │   ├── components/         # Navbar, Hero, NotesGrid, NoteCard, Pagination, Footer...
│   │   ├── context/            # AuthContext (JWT + user state)
│   │   ├── pages/              # Home, NoteDetail, Login, Register, Upload, Dashboard, 404
│   │   ├── utils/              # Formatting helpers
│   │   ├── App.jsx             # Routes
│   │   ├── main.jsx            # Entry point
│   │   └── styles.css          # Responsive design system
│   └── vercel.json             # SPA rewrites
├── server/                     # Express + Mongoose REST API
│   ├── api/index.js            # Vercel serverless entry
│   ├── scripts/                # seed + smoke-test (44 API checks)
│   └── src/
│       ├── config/db.js        # MongoDB connection / in-memory fallback
│       ├── controllers/        # authController, noteController
│       ├── middleware/         # auth, multer upload, error handler
│       ├── models/             # User, Note
│       ├── routes/             # /api/auth, /api/notes
│       ├── utils/              # seed, sample PDFs, token, asyncHandler
│       ├── app.js              # Express app
│       └── server.js           # Local server entry
└── docs/                       # Architecture, testing, deployment guides and screenshots
```

## Local setup

### Prerequisites

- Node.js 18+
- npm
- MongoDB running locally at `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Start the backend

```bash
cd server
npm install
cp .env.example .env      # optional; defaults work for local MongoDB
npm start                 # http://localhost:5000
```

Useful scripts:

```bash
npm run dev               # node --watch
npm run seed              # seed demo user + sample notes manually
npm run smoke             # 44-check API smoke test against API_URL
npm run smoke:live        # run the same suite against the deployed API
```

### 2. Start the frontend

```bash
cd client
npm install
npm run dev               # http://localhost:5173 (proxies /api to localhost:5000)
```

If the backend runs on another port, set `VITE_PROXY_TARGET`:

```bash
VITE_PROXY_TARGET=http://localhost:5200 npm run dev
```

Production build:

```bash
VITE_API_URL=https://campusnotes-api.vercel.app npm run build
```

### Environment variables

**Server (`server/.env`)**

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Local API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/campusnotes` |
| `JWT_SECRET` | Secret used to sign JWT tokens | dev fallback in `.env.example` |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `USE_MEMORY_DB` | Use `mongodb-memory-server` instead of external MongoDB | `false` |

**Client (`client/.env`)**

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_URL` | Backend base URL used in production builds | empty (uses Vite `/api` proxy) |
| `VITE_PROXY_TARGET` | Backend URL for local Vite proxy | `http://localhost:5000` |

## API documentation

Base URL (local): `http://localhost:5000` · Base URL (live): `https://campusnotes-api.vercel.app`

### Health

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API status and timestamp |

### Auth

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | – | Register `{ name, email, password }` and return `{ token, user }` |
| `POST` | `/api/auth/login` | – | Login `{ email, password }` and return `{ token, user }` |
| `GET` | `/api/auth/me` | Bearer | Current user profile |

### Notes

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/notes` | – | List notes. Query: `search`, `subject`, `semester`, `sort`, `page`, `limit` |
| `GET` | `/api/notes/stats` | – | Portal stats `{ totalNotes, totalDownloads, totalViews, subjects, semesters }` |
| `GET` | `/api/notes/my` | Bearer | Notes uploaded by the logged-in user |
| `GET` | `/api/notes/bookmarks` | Bearer | Notes bookmarked by the logged-in user |
| `GET` | `/api/notes/:id` | – | Single note details (increments views) |
| `GET` | `/api/notes/:id/download` | – | Download/stream the PDF. Add `?inline=1` for inline preview |
| `POST` | `/api/notes` | Bearer | Create note using `multipart/form-data` (`title`, `subject`, `semester`, `description`, `tags`, `file` PDF ≤ 5 MB) |
| `PUT` | `/api/notes/:id` | Bearer (owner) | Update note metadata |
| `DELETE` | `/api/notes/:id` | Bearer (owner) | Delete note and its PDF |
| `POST` | `/api/notes/:id/bookmark` | Bearer | Toggle bookmark and return updated `bookmarks` array |

### Example requests

```bash
# Login as the demo user
curl -X POST https://campusnotes-api.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@campusnotes.dev","password":"demo1234"}'

# List notes with search + pagination
curl "https://campusnotes-api.vercel.app/api/notes?search=react&page=1&limit=6"

# Upload a PDF note (authenticated)
curl -X POST https://campusnotes-api.vercel.app/api/notes \
  -H "Authorization: Bearer <TOKEN>" \
  -F "title=Express Routing Notes" \
  -F "subject=Full Stack Development" \
  -F "semester=Semester 5" \
  -F "description=Routes, middleware and controllers" \
  -F "tags=express,routing,backend" \
  -F "file=@notes.pdf"

# Download a PDF
curl -O "https://campusnotes-api.vercel.app/api/notes/<NOTE_ID>/download"
```

## Testing

The backend includes a 44-check smoke test covering health, stats, search, filters, sorting, pagination, auth validation, PDF upload/download/preview, bookmark toggling, ownership rules and cleanup. The client has 4 unit tests for formatting helpers, plus a production build check.

```bash
cd server
npm run smoke                                  # local API at http://localhost:5000
API_URL=http://localhost:5200 npm run smoke    # custom local port
npm run smoke:live                             # live deployment

cd ../client
npm test                                       # formatting helper unit tests
npm run build                                  # production build check
```

All 44 API checks and all 4 client unit tests pass. See [docs/TESTING.md](docs/TESTING.md) for the full test matrix and [.github/workflows/ci.yml](../../.github/workflows/ci.yml) for CI checks.

## Documentation

- [Architecture guide](docs/ARCHITECTURE.md) – frontend/backend structure, data models, request flows and security notes.
- [Testing guide](docs/TESTING.md) – 44-check API suite, client unit tests, build and browser verification.
- [Deployment guide](docs/DEPLOYMENT.md) – Vercel deployment steps, verification and serverless database behaviour.

## Deployment notes

- **Frontend** is deployed on Vercel from `client/` with `VITE_API_URL=https://campusnotes-api.vercel.app` and SPA rewrites in `client/vercel.json`.
- **Backend** is deployed on Vercel from `server/` using `server/api/index.js` and `server/vercel.json`.
- On Vercel, if `MONGODB_URI` is not configured, the API automatically starts a `mongodb-memory-server` instance and seeds the demo user and sample notes. Demo IDs and tokens are deterministic so bookmarks, uploads and login sessions work across serverless instances.
- Data in the deployed in-memory demo resets when serverless instances cold-start. For persistent production storage, set `MONGODB_URI` to a MongoDB Atlas cluster in the Vercel project environment variables. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for details.

## Assignment 5 checklist

- [x] Full MERN stack (MongoDB, Express, React, Node.js)
- [x] Authentication, upload, search, bookmark, download and dashboard flows
- [x] Responsive UI with screenshots
- [x] Live deployed frontend and backend URLs
- [x] Comprehensive README with setup, API docs and demo credentials
- [x] Automated API smoke tests (44 passing checks) and 4 client unit tests
- [x] GitHub Actions CI workflow for all FSD assignments
- [x] 50+ meaningful commits in the project history
