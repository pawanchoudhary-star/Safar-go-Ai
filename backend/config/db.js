const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/backload_ai';

  try {
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.warn(`Local MongoDB Connection failed: ${error.message}. Attempting MongoMemoryServer fallback...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const memoryURI = mongoServer.getUri();
      const conn = await mongoose.connect(memoryURI);
      console.log(`In-Memory MongoDB Started & Connected: ${conn.connection.host}`);
    } catch (fallbackError) {
      console.error(`MongoDB Memory Server fallback also failed: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
