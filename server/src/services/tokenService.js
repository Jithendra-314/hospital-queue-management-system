const Counter = require('../models/Counter');
const { getConnectionStatus } = require('../config/db');
const inMemoryStore = require('../store/inMemoryStore');

async function getNextToken() {
  if (!getConnectionStatus()) {
    return inMemoryStore.getNextToken();
  }
  
  const doc = await Counter.findOneAndUpdate(
    { _id: 'patientToken' },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  ).lean();
  return doc.seq;
}

module.exports = { getNextToken };

