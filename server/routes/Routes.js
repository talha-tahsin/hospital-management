// server/routes/Routes.js
const express = require('express');
const router = express.Router();

// import controllers
const authController = require('../controllers/AuthController');

// import middleware
const authMiddleware = require('../middlewares/AuthMiddleware');

// Auth routes
router.post('/api/auth/login', authController.login);
router.post('/api/auth/register', authController.register);

// Additional endpoints for checking username and email availability during registration
router.post('/api/auth/check-username', authController.checkUsernameAvailability);
router.post('/api/auth/check-email', authController.checkEmailAvailability);

// Protected endpoint to get current user info
router.get('/api/auth/me', authMiddleware, authController.getCurrentUser);
router.post('/api/auth/logout', authMiddleware, authController.logout);

// Test (Patient) api endpoints (protected)
// router.post('/api/create-patients', authMiddleware, patientController.createPatient);


module.exports = router;