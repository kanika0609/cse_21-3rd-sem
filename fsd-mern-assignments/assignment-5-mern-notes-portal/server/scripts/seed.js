require('dotenv').config();
const { connectDB, disconnectDB } = require('../src/config/db');
const { seedDatabase } = require('../src/utils/seed');

async function run() {
  try {
    await connectDB();
    const result = await seedDatabase();
    console.log('Seed result:', result);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
