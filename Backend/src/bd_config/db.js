const mongoose = require('mongoose');

let dbConnected = false;

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/geometrics_3d';
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    dbConnected = true;
    console.log('MongoDB connected:', uri);
  } catch (err) {
    dbConnected = false;
    console.warn('MongoDB not available, running with in-memory catalog fallback:', err.message);
  }
  return dbConnected;
}

function isDBConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDBConnected };
