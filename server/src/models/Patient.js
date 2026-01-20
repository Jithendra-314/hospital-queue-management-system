const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema(
  {
    token: { type: Number, unique: true, index: true },
    name: { type: String, required: true },
    age: { type: Number },
    isEmergency: { type: Boolean, default: false },
    department: { type: String, default: 'General' },
    symptoms: { type: String, default: '' },

    // Assigned doctor (by username + display info)
    assignedDoctorUsername: { type: String },
    assignedDoctorName: { type: String },
    assignedDoctorDepartment: { type: String },

    status: {
      type: String,
      enum: ['WAITING', 'COMPLETED'],
      default: 'WAITING',
      index: true,
    },
    completedAt: { type: Date },

    peopleAheadAtJoin: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Patient', patientSchema);

