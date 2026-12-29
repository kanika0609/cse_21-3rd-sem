# CampusNotes Architecture

CampusNotes is a three-tier MERN application: a React single-page app, an Express REST API, and MongoDB for storage.

```text
┌──────────────────────────┐        HTTPS / JSON        ┌──────────────────────────┐
│  React SPA (Vercel)      │ ─────────────────────────▶ │  Express API (Vercel)    │
│  React Router + Context  │ ◀───────────────────────── │  JWT + Multer + REST     │
└──────────────────────────┘                            └────────────┬─────────────┘
                                                                     │ Mongoose
                                                                     ▼
                                                          ┌──────────────────────┐
                                                          │ MongoDB / Atlas      │
                                                          │ (or memory fallback) │
                                                          └──────────────────────┘
```

## Frontend (`client/`)

- **Entry:** `src/main.jsx` mounts `<BrowserRouter>` and `<AuthProvider>` around `<App />`.
- **Routing:** `src/App.jsx` defines public routes (`/`, `/notes/:id`, `/login`, `/register`), protected routes (`/upload`, `/dashboard` via `ProtectedRoute`), and a `*` 404 route.
- **Auth state:** `src/context/AuthContext.jsx` stores the JWT and user in React state, persists the token in `localStorage`, restores the session with `GET /api/auth/me`, and exposes `login`, `register`, `logout` and `updateBookmarks`.
- **API layer:** `src/api/client.js` wraps `fetch` with `VITE_API_URL`, attaches `Bearer` tokens, serialises JSON or `FormData`, normalises errors, and builds inline/download URLs for PDFs.
- **Pages:**
  - `HomePage` – hero stats, search, subject/semester filters, sorting and pagination.
  - `NoteDetailPage` – metadata, inline PDF preview, download, bookmark and owner delete.
  - `UploadPage` – multipart PDF upload form with drag-and-drop, client-side type/size validation.
  - `DashboardPage` – upload/download/bookmark stats plus tabs for uploaded and bookmarked notes.
  - `LoginPage` / `RegisterPage` – auth forms with demo credential shortcut.
- **Components:** reusable `Navbar`, `Hero`, `NotesGrid`, `NoteCard`, `Pagination`, `AuthShell`, `ProtectedRoute`, `Footer`.
- **Styling:** one design system in `src/styles.css` using CSS custom properties, responsive grids and reduced-motion support.

## Backend (`server/`)

- **Entry points:** `src/server.js` starts the local HTTP server, connects the database, seeds demo data and handles graceful shutdown. `api/index.js` exports the same Express app for Vercel serverless.
- **App setup (`src/app.js`):** Helmet security headers, CORS, JSON/urlencoded body parsing, health and root info routes, `/api/auth`, `/api/notes`, 404 and central error handler.
- **Auth flow:** `authController` validates registration/login, hashes passwords in the `User` model with bcrypt, and signs JWTs with `src/utils/token.js`. `middleware/auth.js` verifies tokens and loads the user. On serverless in-memory instances it can recreate a token's user from JWT claims so sessions survive cold instances.
- **Upload flow:** `middleware/upload.js` uses Multer memory storage with a 5 MB limit and PDF-only file filter. `createNote` stores the PDF buffer in `Note.fileData` (excluded from queries by default with `select: false`).
- **Download flow:** `downloadNote` streams the buffer with `application/pdf`, a safe filename header, and `inline` disposition for preview (`?inline=1`) or `attachment` for downloads.
- **Ownership and bookmarks:** update/delete check `uploadedBy` ownership. Bookmarking toggles the note ID in `User.bookmarks`; deleting a note removes it from every user's bookmarks.
- **Search and listing:** regex-escaped case-insensitive search across title/subject/description/tags, subject and semester filters, four sort orders, and capped pagination (`limit <= 50`).
- **Errors:** `middleware/error.js` maps Mongoose cast/validation/duplicate errors, Multer errors and custom status codes to consistent `{ message }` JSON responses.

## Data model

### User

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | required, 2–60 chars |
| `email` | String | required, unique, lowercase |
| `password` | String | required, bcrypt hash, `select: false` |
| `bookmarks` | `[ObjectId]` | references `Note` |
| `createdAt` / `updatedAt` | Date | timestamps |

### Note

| Field | Type | Notes |
| --- | --- | --- |
| `title` | String | required, max 120 chars |
| `subject` | String | required, max 60 chars |
| `description` | String | max 1000 chars |
| `semester` | String | default `General` |
| `tags` | `[String]` | max 8 tags stored |
| `fileName`, `fileSize`, `mimeType` | String/Number | uploaded PDF metadata |
| `fileData` | Buffer | PDF bytes, `select: false` |
| `uploadedBy` | ObjectId | references `User`, indexed |
| `downloads`, `views` | Number | counters, min 0 |
| `createdAt` / `updatedAt` | Date | timestamps |

Indexes: `{ subject: 1, createdAt: -1 }` for filtered listings, text index on title/subject/description/tags, and index on `uploadedBy`.

## Deployment topology

- **Frontend:** Vercel static build from `client/`, with SPA rewrites in `client/vercel.json` and `VITE_API_URL` pointing to the API.
- **Backend:** Vercel serverless function from `server/api/index.js` with rewrites in `server/vercel.json`.
- **Database:** local development uses `mongodb://127.0.0.1:27017/campusnotes`. On Vercel, without `MONGODB_URI`, the API starts `mongodb-memory-server` and seeds the demo account and sample notes. Demo IDs are deterministic and JWT claims carry enough user data for auth to work across instances. For persistent production data, configure `MONGODB_URI` with MongoDB Atlas.

## Security notes

- Passwords are hashed with bcrypt and never returned by `toJSON`.
- JWT-protected routes reject missing/invalid/expired tokens with `401`.
- Ownership checks return `403` for non-owner edits/deletes.
- Uploads are restricted to PDF files up to 5 MB and served with a sanitised filename.
- Helmet sets security headers; CORS is enabled for the SPA; auth endpoints are rate-limited (80 requests per 15 minutes per IP).
