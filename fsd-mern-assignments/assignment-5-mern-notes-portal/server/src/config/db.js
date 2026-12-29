const mongoose = require('mongoose');

let memoryServer = null;
let connectingPromise = null;

async function startMemoryServer() {
  if (memoryServer) return memoryServer;

  // Loaded only when needed so local development uses a real MongoDB server.
  const { MongoMemoryServer } = require('mongodb-memory-server');
  const options = {
    instance: { dbName: 'campusnotes' },
    binary: {
      downloadDir:
        process.env.MONGOMS_DOWNLOAD_DIR ||
        (process.env.VERCEL ? '/tmp/mongodb-binaries' : undefined)
    }
  };

  if (!options.binary.downloadDir) {
    delete options.binary.downloadDir;
  }

  memoryServer = await MongoMemoryServer.create(options);
  console.log('In-memory MongoDB started for this server instance');
  return memoryServer;
}

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  connectingPromise = (async () => {
    let uri = process.env.MONGODB_URI;
    const useMemory =
      process.env.USE_MEMORY_DB === 'true' ||
      (!uri && Boolean(process.env.VERCEL));

    if (useMemory) {
      const memory = await startMemoryServer();
      uri = memory.getUri('campusnotes');
    }

    uri = uri || 'mongodb://127.0.0.1:27017/campusnotes';

    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
    return mongoose.connection;
  })();

  try {
    return await connectingPromise;
  } catch (error) {
    connectingPromise = null;
    throw error;
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
  connectingPromise = null;

  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
