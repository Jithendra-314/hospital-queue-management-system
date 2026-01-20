// In-memory "database" of doctors.
// Each doctor belongs to a department and can be selected during patient registration.

let doctorIdCounter = 1;

const doctors = [
  { id: doctorIdCounter++, name: 'Dr. Rajesh Sharma', department: 'General' },
  { id: doctorIdCounter++, name: 'Dr. Meera Nair', department: 'Pediatrics' },
  { id: doctorIdCounter++, name: 'Dr. Arjun Verma', department: 'Cardiology' },
  { id: doctorIdCounter++, name: 'Dr. Kavita Rao', department: 'Orthopedics' },
  { id: doctorIdCounter++, name: 'Dr. Sanjay Kulkarni', department: 'Emergency' },
];

function getAllDoctors() {
  return [...doctors];
}

function getDoctorById(id) {
  return doctors.find((d) => d.id === id) || null;
}

module.exports = {
  getAllDoctors,
  getDoctorById,
};

