# FSD – MERN Stack Assignments

**Submitted by:** Kanika Singh

This folder contains the five Full Stack Development (MERN) assignments completed as part of the FSD practical work.

## Assignments

| # | Assignment | Folder | Tech |
| --- | --- | --- | --- |
| 1 | Student Registration Form (Express + MongoDB + Mongoose) | [`assignment-1-student-registration`](./assignment-1-student-registration) | Express, Mongoose, HTML |
| 2 | RESTful Student API (CRUD) | [`assignment-2-student-rest-api`](./assignment-2-student-rest-api) | Express, MongoDB, REST |
| 3 | GraphQL API with Query + Mutation | [`assignment-3-graphql-api`](./assignment-3-graphql-api) | Express, GraphQL |
| 4 | FSD Notes Portal (React + Express) | [`assignment-4-notes-portal`](./assignment-4-notes-portal) | React, Vite, Express |
| 5 | Final MERN Stack Project — CampusNotes | [`assignment-5-mern-notes-portal`](./assignment-5-mern-notes-portal) | MongoDB, Express, React, Node.js |

Each assignment folder has its own `README.md` with setup steps, sample requests/responses and screenshots or test output.

## Common prerequisites

- Node.js 18+
- npm
- MongoDB Community Server running locally on `mongodb://127.0.0.1:27017` (for Assignments 1, 2 and 5 local development)

## Quick start

```bash
cd assignment-1-student-registration && npm install && npm start
cd assignment-2-student-rest-api && npm install && npm start
cd assignment-3-graphql-api && npm install && npm start
cd assignment-4-notes-portal && npm install && npm start      # backend
cd assignment-4-notes-portal/client && npm install && npm run dev
```

For Assignment 5, see its dedicated [README](./assignment-5-mern-notes-portal/README.md), which includes the **live deployment links**, full API documentation, screenshots and setup steps.

## Assignment 5 live links

- **Live app:** https://campusnotes-web.vercel.app
- **Live API:** https://campusnotes-api.vercel.app/api/health
- **Demo account:** `demo@campusnotes.dev` / `demo1234`

## CI checks

Pushes and pull requests touching `fsd-mern-assignments/` run the GitHub Actions workflow in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml): server syntax checks for Assignments 1–4, Assignment 4 client build, Assignment 5 API smoke suite (44 checks with in-memory MongoDB) and Assignment 5 client unit tests + production build.
