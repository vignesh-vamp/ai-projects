const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log('Local MongoDB connection failed, attempting to use In-Memory Database for development...');
    try {
      const mongod = await MongoMemoryServer.create();
      const uri = mongod.getUri();
      const conn = await mongoose.connect(uri);
      console.log(`Fallback: MongoDB Memory Server Connected: ${conn.connection.host}`);
    } catch (fallbackError) {
      console.error(`Error: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
