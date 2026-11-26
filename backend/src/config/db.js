const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/booking_scheduler';

  const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    autoIndex: true,
  };

  try {
    const conn = await mongoose.connect(mongoURI, options);
    isConnected = true;
    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}`);

    mongoose.connection.on('error', (err) => {
      console.error(`[MongoDB] Connection error: ${err.message}`);
      isConnected = false;
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[MongoDB] Disconnected from database');
      isConnected = false;
    });

    mongoose.connection.on('reconnected', () => {
      console.log('[MongoDB] Reconnected to database');
      isConnected = true;
    });

    return conn;
  } catch (error) {
    console.error(`[MongoDB] Initial connection failed: ${error.message}`);
    isConnected = false;
    // Don't crash immediately in dev to allow health checks to respond with 503
    if (process.env.NODE_ENV === 'production' && !process.env.MONGODB_URI) {
      process.exit(1);
    }
  }
};

const getDbStatus = () => {
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const stateCode = mongoose.connection.readyState;
  return {
    state: stateMap[stateCode] || 'unknown',
    connected: stateCode === 1,
  };
};

module.exports = { connectDB, getDbStatus };
