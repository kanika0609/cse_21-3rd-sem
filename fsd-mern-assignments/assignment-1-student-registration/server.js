const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/StudentDB';

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

mongoose
  .connect(MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.log('MongoDB connection error:', err.message));

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    rollno: { type: Number, required: true }
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/add-student', async (req, res) => {
  try {
    const student = new Student({
      name: req.body.name,
      email: req.body.email,
      rollno: req.body.rollno
    });
    await student.save();
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>Student Saved</title></head>
        <body style="font-family: sans-serif; padding: 32px;">
          <h2>Student saved successfully!</h2>
          <p><strong>Name:</strong> ${student.name}</p>
          <p><strong>Email:</strong> ${student.email}</p>
          <p><strong>Roll Number:</strong> ${student.rollno}</p>
          <p><a href="/">Register another student</a></p>
        </body>
      </html>
    `);
  } catch (err) {
    res.status(500).send('Error saving student');
  }
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
