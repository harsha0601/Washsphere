const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/admin-login', authController.adminLogin);
router.post('/student-login', authController.studentLogin);
router.put('/change-admin-password', authController.changeAdminPassword);

module.exports = router;
