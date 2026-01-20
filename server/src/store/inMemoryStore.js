// In-memory store for when MongoDB is not connected
// This provides a complete working system without database

let tokenCounter = 1;
const patients = [];
const doctors = [
  { username: 'dr-general', doctorName: 'Dr. Rajesh Sharma', department: 'General' },
  { username: 'dr-pediatrics', doctorName: 'Dr. Meera Nair', department: 'Pediatrics' },
  { username: 'dr-cardiology', doctorName: 'Dr. Arjun Verma', department: 'Cardiology' },
  { username: 'dr-orthopedics', doctorName: 'Dr. Kavita Rao', department: 'Orthopedics' },
  { username: 'dr-emergency', doctorName: 'Dr. Sanjay Kulkarni', department: 'Emergency' },
];

function getNextToken() {
  return tokenCounter++;
}

function addPatient(patientData) {
  const patient = {
    _id: `mem_${Date.now()}_${Math.random()}`,
    token: getNextToken(),
    ...patientData,
    createdAt: new Date(),
    status: patientData.status || 'WAITING',
  };
  patients.push(patient);
  return patient;
}

function findPatients(query = {}) {
  let filtered = [...patients];
  
  if (query.status) {
    filtered = filtered.filter(p => p.status === query.status);
  }
  if (query.assignedDoctorUsername) {
    filtered = filtered.filter(p => p.assignedDoctorUsername === query.assignedDoctorUsername);
  }
  
  return filtered.sort((a, b) => {
    // Emergency first
    if (a.isEmergency !== b.isEmergency) {
      return b.isEmergency ? 1 : -1;
    }
    // Then by createdAt
    return new Date(a.createdAt) - new Date(b.createdAt);
  });
}

function countPatients(query = {}) {
  return findPatients(query).length;
}

function updatePatient(id, update) {
  const idx = patients.findIndex(p => p._id === id || p.token === id);
  if (idx === -1) return null;
  patients[idx] = { ...patients[idx], ...update };
  return patients[idx];
}

function getDoctors() {
  return [...doctors];
}

function findDoctorByUsername(username) {
  return doctors.find(d => d.username === username) || null;
}

module.exports = {
  getNextToken,
  addPatient,
  findPatients,
  countPatients,
  updatePatient,
  getDoctors,
  findDoctorByUsername,
};
