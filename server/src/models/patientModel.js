// In-memory patient queue model.
// This can be replaced with MongoDB easily by swapping the implementation
// while keeping the same interface.

const { getDoctorById } = require('./doctorModel');

let tokenCounter = 1;

// Two separate queues to implement priority:
// - emergencyQueue: for emergency patients (higher priority)
// - normalQueue: for non-emergency patients
const emergencyQueue = [];
const normalQueue = [];

// Statistics for average waiting count (people ahead when patient joined)
const stats = {
  totalPatientsRegistered: 0,
  cumulativePeopleAhead: 0,
};

class Patient {
  constructor({ name, age, isEmergency, department, symptoms, doctorId }) {
    this.token = tokenCounter++;
    this.name = name;
    this.age = age;
    this.isEmergency = !!isEmergency;
    this.department = department || 'General';
    this.symptoms = symptoms || '';
    this.createdAt = new Date();

    // Optional doctor assignment
    const numericDoctorId =
      typeof doctorId === 'string' ? parseInt(doctorId, 10) : doctorId;
    if (numericDoctorId) {
      const doctor = getDoctorById(numericDoctorId);
      if (doctor) {
        this.doctorId = doctor.id;
        this.doctorName = doctor.name;
        this.doctorDepartment = doctor.department;
      }
    }

    // Will be set when enqueued
    this.peopleAheadAtJoin = 0;
  }
}

function getTotalQueueLength() {
  return emergencyQueue.length + normalQueue.length;
}

function registerPatient(data) {
  const patient = new Patient(data);

  const peopleAhead = getTotalQueueLength();
  patient.peopleAheadAtJoin = peopleAhead;

  // Update stats
  stats.totalPatientsRegistered += 1;
  stats.cumulativePeopleAhead += peopleAhead;

  if (patient.isEmergency) {
    emergencyQueue.push(patient);
  } else {
    normalQueue.push(patient);
  }

  return patient;
}

function peekCurrent() {
  if (emergencyQueue.length > 0) {
    return emergencyQueue[0];
  }
  if (normalQueue.length > 0) {
    return normalQueue[0];
  }
  return null;
}

function peekNext() {
  if (emergencyQueue.length > 1) {
    // Second in emergency queue
    return emergencyQueue[1];
  }
  if (emergencyQueue.length === 1) {
    // First in normal queue is next after current emergency
    return normalQueue[0] || null;
  }
  // No emergency; next is second in normal queue
  if (normalQueue.length > 1) {
    return normalQueue[1];
  }
  return null;
}

function completeCurrent() {
  if (emergencyQueue.length > 0) {
    return emergencyQueue.shift();
  }
  if (normalQueue.length > 0) {
    return normalQueue.shift();
  }
  return null;
}

function getAllPatients() {
  return {
    emergencyQueue: [...emergencyQueue],
    normalQueue: [...normalQueue],
  };
}

function getStats() {
  const totalQueue = getTotalQueueLength();
  const averageWaitingCount =
    stats.totalPatientsRegistered === 0
      ? 0
      : stats.cumulativePeopleAhead / stats.totalPatientsRegistered;

  return {
    totalQueue,
    emergencyCount: emergencyQueue.length,
    normalCount: normalQueue.length,
    totalPatientsRegistered: stats.totalPatientsRegistered,
    averageWaitingCount: Number(averageWaitingCount.toFixed(2)),
  };
}

// Example MongoDB schema (for future extension):
// const mongoose = require('mongoose');
// const patientSchema = new mongoose.Schema({
//   token: { type: Number, unique: true },
//   name: String,
//   age: Number,
//   isEmergency: Boolean,
//   department: String,
//   symptoms: String,
//   createdAt: { type: Date, default: Date.now },
//   peopleAheadAtJoin: Number,
// });
// module.exports = mongoose.model('Patient', patientSchema);

module.exports = {
  registerPatient,
  peekCurrent,
  peekNext,
  completeCurrent,
  getAllPatients,
  getStats,
};

