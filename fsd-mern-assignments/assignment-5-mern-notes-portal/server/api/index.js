const app = require('../src/app');
const { connectDB } = require('../src/config/db');
const { seedDatabase } = require('../src/utils/seed');

let readyPromise = null;

async function initialize() {
  await connectDB();
  await seedDatabase();
}

module.exports = async (req, res) => {
  try {
    if (!readyPromise) {
      readyPromise = initialize().catch((error) => {
        readyPromise = null;
        throw error;
      });
    }

    await readyPromise;
    return app(req, res);
  } catch (error) {
    console.error('API initialization failed:', error);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ message: 'Server initialization failed' }));
  }
};
