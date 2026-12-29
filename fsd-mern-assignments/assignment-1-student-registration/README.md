# Assignment 1 – Student Registration Form using Express, MongoDB and Mongoose

**Name:** Kanika Singh

## Objective

Create a simple web form that accepts student details (Name, Email, Roll Number) and stores them in MongoDB using Mongoose through an Express server.

## Technologies & packages

- Node.js
- Express
- MongoDB
- Mongoose

## Folder structure

```
assignment-1-student-registration/
  server.js
  package.json
  public/
    index.html
```

## Setup & run

```bash
cd assignment-1-student-registration
npm install
# Make sure MongoDB is running locally on port 27017
npm start
```

Open <http://localhost:5000> in the browser.

Environment variables (optional):

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `5000` | Server port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/StudentDB` | MongoDB connection string |

## How it works

1. `express.static('public')` serves the registration form.
2. `express.urlencoded()` parses the HTML form data.
3. The Mongoose `Student` model stores `name`, `email` and `rollno`.
4. `POST /add-student` creates and saves a new student document.
5. A confirmation page is returned after the record is saved.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/` | Registration form |
| POST | `/add-student` | Save a student to MongoDB |

## Test output

```
$ curl -X POST http://localhost:5000/add-student \
  -d "name=Kanika Singh&email=kanika@example.com&rollno=101"
HTTP/1.1 200 OK

<h2>Student saved successfully!</h2>
<p><strong>Name:</strong> Kanika Singh</p>
<p><strong>Email:</strong> kanika@example.com</p>
<p><strong>Roll Number:</strong> 101</p>

$ mongosh --quiet --eval 'db.students.find().toArray()'
[ { _id: ObjectId(...), name: 'Kanika Singh', email: 'kanika@example.com', rollno: 101, ... } ]
```
