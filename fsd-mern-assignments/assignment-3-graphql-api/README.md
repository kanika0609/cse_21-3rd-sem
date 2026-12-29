# Assignment 3 – Basic GraphQL API using Express

**Name:** Kanika Singh

## Objective

Create a basic GraphQL API and execute queries to retrieve student information. A mutation `addStudent` was added as the task extension.

## Technologies & packages

- Node.js
- Express 4
- `graphql` 15
- `express-graphql` 0.12

## Setup & run

```bash
cd assignment-3-graphql-api
npm install
npm start
```

Open GraphiQL at <http://localhost:4000/graphql>.

## Schema

```graphql
type Student {
  id: ID
  name: String
  course: String
}

type Query {
  hello: String
  students: [Student]
  student(id: ID!): Student
}

type Mutation {
  addStudent(name: String!, course: String!): Student
}
```

## Sample queries

### Hello

```graphql
{ hello }
```

```json
{ "data": { "hello": "Welcome to GraphQL API" } }
```

### All students

```graphql
{ students { id name course } }
```

```json
{
  "data": {
    "students": [
      { "id": "1", "name": "Aarav", "course": "CSE" },
      { "id": "2", "name": "Diya", "course": "IT" }
    ]
  }
}
```

### Single student

```graphql
{ student(id: "1") { name course } }
```

```json
{ "data": { "student": { "name": "Aarav", "course": "CSE" } } }
```

### Mutation – add a student

```graphql
mutation {
  addStudent(name: "Kanika", course: "CSE") {
    id
    name
    course
  }
}
```

```json
{ "data": { "addStudent": { "id": "3", "name": "Kanika", "course": "CSE" } } }
```

## Test output (curl)

```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ students { id name course } }"}'
```

```json
{"data":{"students":[{"id":"1","name":"Aarav","course":"CSE"},{"id":"2","name":"Diya","course":"IT"}]}}
```
