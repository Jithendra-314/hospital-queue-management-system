const User = require('../models/User');
const { getConnectionStatus } = require('../config/db');
const inMemoryStore = require('../store/inMemoryStore');

// Receptionist: list all doctors from DB
exports.getDoctors = async (req, res, next) => {
  try {
    const useDB = getConnectionStatus();
    let doctors;
    
    if (useDB) {
      doctors = await User.find({ role: 'doctor' })
        .select('username doctorName department -_id')
        .lean();
    } else {
      doctors = inMemoryStore.getDoctors().map(d => ({
        username: d.username,
        doctorName: d.doctorName,
        department: d.department,
      }));
    }
    
    res.json({ doctors });
  } catch (err) {
    next(err);
  }
};

