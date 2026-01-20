const mongoose = require('mongoose');

let isConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('MONGODB_URI not set. Running in in-memory mode.');
    isConnected = false;
    return { connected: false };
  }

  try {
    await mongoose.connect(uri, {
      dbName: process.env.MONGODB_DBNAME || undefined,
    });
    console.log('MongoDB connected');
    isConnected = true;
    return { connected: true };
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.warn('Falling back to in-memory mode.');
    isConnected = false;
    return { connected: false };
  }
}

function getConnectionStatus() {
  return isConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, getConnectionStatus };

