# Assignment 2 – RESTful API with Express and MongoDB (CRUD)

**Name:** Kanika Singh

## Objective

Develop REST API endpoints to create, read, update and delete student records stored in MongoDB.

## Technologies & packages

- Node.js
- Express
- MongoDB
- Mongoose

## Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/students` | Add a student |
| GET | `/students` | Get all students |
| GET | `/students/:id` | Get one student |
| PUT | `/students/:id` | Update a student |
| DELETE | `/students/:id` | Delete a student |

## Setup & run

```bash
cd assignment-2-student-rest-api
npm install
npm start
```

API runs at <http://localhost:5000>.

Environment variables (optional): `PORT` and `MONGODB_URI` (default `mongodb://127.0.0.1:27017/StudentDB`).

## Sample requests (Postman / Thunder Client / curl)

### 1. Create

```bash
curl -X POST http://localhost:5000/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Aarav Sharma","email":"aarav@example.com","rollno":101}'
```

Response `201 Created`:

```json
{
  "_id": "66b0f0a1e1b2c3d4e5f6a7b8",
  "name": "Aarav Sharma",
  "email": "aarav@example.com",
  "rollno": 101,
  "createdAt": "2026-12-29T10:00:00.000Z",
  "updatedAt": "2026-12-29T10:00:00.000Z"
}
```

### 2. Read all

```bash
curl http://localhost:5000/students
```

### 3. Read one

```bash
curl http://localhost:5000/students/<id>
```

### 4. Update

```bash
curl -X PUT http://localhost:5000/students/<id> \
  -H "Content-Type: application/json" \
  -d '{"name":"Aarav Sharma","email":"aarav@example.com","rollno":102}'
```

### 5. Delete

```bash
curl -X DELETE http://localhost:5000/students/<id>
```

```json
{ "message": "Student deleted successfully" }
```

## Verification output

```
POST   /students      → 201 Created
GET    /students      → 200 OK (array of students)
GET    /students/:id  → 200 OK
PUT    /students/:id  → 200 OK (updated record)
DELETE /students/:id  → 200 OK { "message": "Student deleted successfully" }
GET    /students/bad-id → 400 Bad Request { "message": "Invalid student ID" }
GET    /students/<valid-missing-id> → 404 Not Found { "message": "Student not found" }
```

## Expected learning

HTTP methods, Express routes, JSON request/response handling, Mongoose models, validation and CRUD operations.
