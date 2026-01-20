// Per-doctor priority queue logic
// Queue order: Emergency before normal, FIFO within each group

const Patient = require('../models/Patient');
const { getConnectionStatus } = require('../config/db');
const inMemoryStore = require('../store/inMemoryStore');

async function getDoctorQueue(doctorUsername) {
  if (!getConnectionStatus()) {
    return inMemoryStore.findPatients({
      assignedDoctorUsername: doctorUsername,
      status: 'WAITING',
    });
  }
  
  return Patient.find({ assignedDoctorUsername: doctorUsername, status: 'WAITING' })
    .sort({ isEmergency: -1, createdAt: 1 })
    .lean();
}

async function getCurrentAndNextForDoctor(doctorUsername) {
  const waiting = await getDoctorQueue(doctorUsername);
  return {
    currentPatient: waiting[0] || null,
    nextPatient: waiting[1] || null,
  };
}

module.exports = { getDoctorQueue, getCurrentAndNextForDoctor };

