const User = require('../models/User');
const Note = require('../models/Note');
const { buildSamplePdf } = require('./samplePdfs');

// Deterministic IDs keep the demo account and sample notes stable across
// serverless instances that each start their own in-memory MongoDB.
const DEMO_USER = {
  _id: '65f000000000000000000001',
  name: 'Demo Student',
  email: 'demo@campusnotes.dev',
  password: 'demo1234'
};

const SAMPLE_NOTES = [
  {
    _id: '65f000000000000000000101',
    title: 'FSD Node.js Notes',
    subject: 'Full Stack Development',
    semester: 'Semester 5',
    description:
      'Complete Node.js and Express revision notes covering modules, npm, middleware, routing and Mongoose.',
    tags: ['nodejs', 'express', 'mongodb', 'backend'],
    fileName: 'FSD-Node.pdf',
    lines: [
      'Topics covered in this note:',
      '1. Introduction to Node.js and the V8 runtime',
      '2. Modules: CommonJS and ES Modules',
      '3. npm, package.json and dependency management',
      '4. HTTP servers with Node and Express',
      '5. Middleware, routing and error handling',
      '6. MongoDB and Mongoose models',
      '7. Environment variables and deployment basics'
    ]
  },
  {
    _id: '65f000000000000000000102',
    title: 'React Fundamentals',
    subject: 'React',
    semester: 'Semester 5',
    description:
      'React notes on components, props, state, effects, forms, lists and fetching data from APIs.',
    tags: ['react', 'hooks', 'vite', 'frontend'],
    fileName: 'React-Notes.pdf',
    lines: [
      'Topics covered in this note:',
      '1. Components, props and JSX',
      '2. State management with useState',
      '3. Side effects with useEffect',
      '4. Lists, keys and conditional rendering',
      '5. Forms and controlled inputs',
      '6. Lifting state and passing callbacks',
      '7. Fetching data from REST APIs',
      '8. Building production bundles with Vite'
    ]
  },
  {
    _id: '65f000000000000000000103',
    title: 'JavaScript Essentials',
    subject: 'JavaScript',
    semester: 'Semester 3',
    description:
      'Core JavaScript concepts including arrays, objects, async/await, DOM events and ES modules.',
    tags: ['javascript', 'async', 'dom', 'fundamentals'],
    fileName: 'JavaScript-Notes.pdf',
    lines: [
      'Topics covered in this note:',
      '1. Variables, data types and operators',
      '2. Functions, arrow functions and scope',
      '3. Arrays, objects and destructuring',
      '4. map, filter and reduce',
      '5. Promises, async/await and error handling',
      '6. DOM manipulation and events',
      '7. ES modules and modern syntax',
      '8. Useful debugging tips'
    ]
  }
];

async function seedDatabase() {
  let demoUser = await User.findOne({ email: DEMO_USER.email });

  if (!demoUser) {
    demoUser = await User.create(DEMO_USER);
    console.log('Seeded demo user: demo@campusnotes.dev / demo1234');
  }

  const existingNotes = await Note.countDocuments();
  if (existingNotes > 0) {
    return { seeded: false, noteCount: existingNotes };
  }

  for (const sample of SAMPLE_NOTES) {
    const fileData = buildSamplePdf(sample.title, sample.lines);

    await Note.create({
      _id: sample._id,
      title: sample.title,
      subject: sample.subject,
      semester: sample.semester,
      description: sample.description,
      tags: sample.tags,
      fileName: sample.fileName,
      fileSize: fileData.length,
      mimeType: 'application/pdf',
      fileData,
      uploadedBy: demoUser._id
    });
  }

  console.log(`Seeded ${SAMPLE_NOTES.length} sample notes`);
  return { seeded: true, noteCount: SAMPLE_NOTES.length };
}

module.exports = { seedDatabase, DEMO_USER, SAMPLE_NOTES };
