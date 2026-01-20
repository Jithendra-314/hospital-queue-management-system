const mongoose = require('mongoose');

// Simple user model for hackathon:
// - receptionist: can register/assign
// - doctor: can view assigned patients and complete consultations
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true }, // demo only (plain). For production use bcrypt.
    role: { type: String, required: true, enum: ['receptionist', 'doctor'] },

    // Only for doctors
    doctorName: { type: String },
    department: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

