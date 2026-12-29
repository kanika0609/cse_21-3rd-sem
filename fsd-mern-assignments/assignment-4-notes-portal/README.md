# Assignment 4 – FSD Notes Portal: Search and Download Notes (React + Express)

**Name:** Kanika Singh

## Objective

Build a notes portal where students can search available notes and download PDF files. The React frontend filters notes with state, and an Express endpoint serves the PDFs from the `files` folder.

## Technologies & packages

| Layer | Packages |
| --- | --- |
| Backend | Node.js, Express |
| Frontend | React 18, Vite |

## Folder structure

```
assignment-4-notes-portal/
  server.js
  package.json
  files/
    FSD-Node.pdf
    React-Notes.pdf
    JavaScript-Notes.pdf
  client/
    package.json
    vite.config.js
    index.html
    src/
      main.jsx
      App.jsx
      styles.css
```

## Setup & run

### 1. Backend

```bash
cd assignment-4-notes-portal
npm install
npm start
# Express server running on http://localhost:5000
```

### 2. Frontend (separate terminal)

```bash
cd assignment-4-notes-portal/client
npm install
npm run dev
# React app running on http://localhost:5173
```

Optional: create `client/.env` with `VITE_API_URL=http://localhost:5000` if the backend runs on another URL.

## Features

- Displays `FSD-Node.pdf`, `React-Notes.pdf` and `JavaScript-Notes.pdf`.
- Search box filters notes by file name (case-insensitive) using React state and `Array.filter`.
- Each note has a **Download** button linking to `GET /files/:file`.
- Express uses `res.download()` and `path.basename()` to safely serve files from `files/`.
- Missing files return `404 File not found`.

## Backend endpoint

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/files/:file` | Download a PDF from the `files` folder |

## Test output

```
$ curl -OJ http://localhost:5000/files/FSD-Node.pdf
  % Total    % Received % Xferd ...
100  1308  100  1308    0     0  ...  FSD-Node.pdf

$ file FSD-Node.pdf
FSD-Node.pdf: PDF document, version 1.4, 1 pages

$ curl -i http://localhost:5000/files/does-not-exist.pdf
HTTP/1.1 404 Not Found
File not found
```
