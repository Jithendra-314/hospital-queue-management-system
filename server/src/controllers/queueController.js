const Patient = require('../models/Patient');
const User = require('../models/User');
const { getNextToken } = require('../services/tokenService');
const { getCurrentAndNextForDoctor } = require('../services/queueService');
const { getConnectionStatus } = require('../config/db');
const inMemoryStore = require('../store/inMemoryStore');

// Register a new patient (normal or emergency)
exports.registerPatient = (req, res) => {
  // Legacy in-memory controller kept for compatibility; replaced by async DB controller below.
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  return res.status(410).json({
    message:
      'Endpoint updated. Please use the latest backend with MongoDB-enabled register endpoint.',
  });
};

// Get current and next patient
exports.getCurrentAndNext = (req, res) => {
  return res.status(410).json({
    message:
      'Endpoint updated. Please use /api/doctor/me/queue for doctor-specific queue.',
  });
};

// Complete consultation for current patient
exports.completeCurrent = (req, res) => {
  return res.status(410).json({
    message:
      'Endpoint updated. Please use /api/doctor/me/complete for doctor completion.',
  });
};

// Get overall queue statistics
exports.getQueueStats = (req, res) => {
  return res.status(410).json({
    message:
      'Endpoint updated. Please use /api/receptionist/stats for receptionist stats.',
  });
};

// Get full queue details (for dashboard)
exports.getFullQueue = (req, res) => {
  return res.status(410).json({
    message:
      'Endpoint updated. Please use receptionist/doctor specific endpoints.',
  });
};

// ------------------------
// NEW MongoDB-backed APIs
// ------------------------

// Receptionist: register patient and assign doctor
exports.registerPatientDB = async (req, res, next) => {
  try {
    const { name, age, isEmergency, department, symptoms, doctorUsername } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    if (!doctorUsername)
      return res.status(400).json({ message: 'doctorUsername is required' });

    const useDB = getConnectionStatus();
    let doctor;

    if (useDB) {
      doctor = await User.findOne({ username: doctorUsername, role: 'doctor' }).lean();
    } else {
      doctor = inMemoryStore.findDoctorByUsername(doctorUsername);
      if (doctor) {
        doctor = { ...doctor, role: 'doctor' };
      }
    }

    if (!doctor) return res.status(400).json({ message: 'Invalid doctor' });

    const token = await getNextToken();

    let peopleAheadAtJoin;
    if (useDB) {
      peopleAheadAtJoin = await Patient.countDocuments({ status: 'WAITING' });
    } else {
      peopleAheadAtJoin = inMemoryStore.countPatients({ status: 'WAITING' });
    }

    let patient;
    if (useDB) {
      patient = await Patient.create({
        token,
        name,
        age,
        isEmergency: !!isEmergency,
        department: department || 'General',
        symptoms: symptoms || '',
        assignedDoctorUsername: doctor.username,
        assignedDoctorName: doctor.doctorName,
        assignedDoctorDepartment: doctor.department,
        peopleAheadAtJoin,
        status: 'WAITING',
      });
    } else {
      patient = inMemoryStore.addPatient({
        token,
        name,
        age,
        isEmergency: !!isEmergency,
        department: department || 'General',
        symptoms: symptoms || '',
        assignedDoctorUsername: doctor.username,
        assignedDoctorName: doctor.doctorName,
        assignedDoctorDepartment: doctor.department,
        peopleAheadAtJoin,
        status: 'WAITING',
      });
    }

    return res.status(201).json({ message: 'Patient registered', patient });
  } catch (err) {
    next(err);
  }
};

// Receptionist: list patients (waiting + completed)
exports.listPatients = async (req, res, next) => {
  try {
    const status = req.query.status;
    const useDB = getConnectionStatus();
    
    let patients;
    if (useDB) {
      const q = status ? { status } : {};
      patients = await Patient.find(q).sort({ createdAt: -1 }).lean();
    } else {
      const q = status ? { status } : {};
      patients = inMemoryStore.findPatients(q).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    
    res.json({ patients });
  } catch (err) {
    next(err);
  }
};

// Receptionist: basic stats
exports.getReceptionistStats = async (req, res, next) => {
  try {
    const useDB = getConnectionStatus();
    
    let totalWaiting, totalCompleted, averageWaitingCount;
    
    if (useDB) {
      totalWaiting = await Patient.countDocuments({ status: 'WAITING' });
      totalCompleted = await Patient.countDocuments({ status: 'COMPLETED' });
      const avg = await Patient.aggregate([
        { $group: { _id: null, avg: { $avg: '$peopleAheadAtJoin' } } },
      ]);
      averageWaitingCount = Number(((avg[0]?.avg || 0)).toFixed(2));
    } else {
      totalWaiting = inMemoryStore.countPatients({ status: 'WAITING' });
      totalCompleted = inMemoryStore.countPatients({ status: 'COMPLETED' });
      const allPatients = inMemoryStore.findPatients({});
      const sum = allPatients.reduce((acc, p) => acc + (p.peopleAheadAtJoin || 0), 0);
      averageWaitingCount = allPatients.length > 0 ? Number((sum / allPatients.length).toFixed(2)) : 0;
    }

    res.json({
      totalWaiting,
      totalCompleted,
      averageWaitingCount,
    });
  } catch (err) {
    next(err);
  }
};

// Doctor: see assigned queue (current/next + full list)
exports.getDoctorQueue = async (req, res, next) => {
  try {
    const doctorUsername = req.user.username;
    const { currentPatient, nextPatient } = await getCurrentAndNextForDoctor(doctorUsername);

    const useDB = getConnectionStatus();
    let waiting;
    
    if (useDB) {
      waiting = await Patient.find({
        assignedDoctorUsername: doctorUsername,
        status: 'WAITING',
      })
        .sort({ isEmergency: -1, createdAt: 1 })
        .lean();
    } else {
      waiting = inMemoryStore.findPatients({
        assignedDoctorUsername: doctorUsername,
        status: 'WAITING',
      });
    }

    res.json({ currentPatient, nextPatient, waiting });
  } catch (err) {
    next(err);
  }
};

// Doctor: mark current as completed
exports.completeDoctorCurrent = async (req, res, next) => {
  try {
    const doctorUsername = req.user.username;
    const { currentPatient } = await getCurrentAndNextForDoctor(doctorUsername);
    if (!currentPatient) return res.status(400).json({ message: 'No patients assigned' });

    const useDB = getConnectionStatus();
    
    if (useDB) {
      await Patient.updateOne(
        { _id: currentPatient._id },
        { $set: { status: 'COMPLETED', completedAt: new Date() } }
      );
    } else {
      inMemoryStore.updatePatient(currentPatient._id, {
        status: 'COMPLETED',
        completedAt: new Date(),
      });
    }

    const after = await getCurrentAndNextForDoctor(doctorUsername);
    res.json({ message: 'Consultation completed', completedPatient: currentPatient, ...after });
  } catch (err) {
    next(err);
  }
};

