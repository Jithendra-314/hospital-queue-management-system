const express = require('express');
const queueController = require('../controllers/queueController');
const doctorController = require('../controllers/doctorController');
const authController = require('../controllers/authController');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();

// AUTH
router.post('/auth/login', authController.login);

// Receptionist endpoints
router.get('/doctors', authRequired, requireRole('receptionist'), doctorController.getDoctors);
router.post('/patients', authRequired, requireRole('receptionist'), queueController.registerPatientDB);
router.get('/receptionist/patients', authRequired, requireRole('receptionist'), queueController.listPatients);
router.get('/receptionist/stats', authRequired, requireRole('receptionist'), queueController.getReceptionistStats);

// Doctor endpoints (doctor sees only their assigned queue)
router.get('/doctor/me/queue', authRequired, requireRole('doctor'), queueController.getDoctorQueue);
router.post('/doctor/me/complete', authRequired, requireRole('doctor'), queueController.completeDoctorCurrent);

module.exports = router;

