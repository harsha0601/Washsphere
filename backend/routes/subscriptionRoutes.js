const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscriptionController');

router.post('/purchase', subscriptionController.purchasePass);
router.post('/buy-pass', subscriptionController.purchasePass);
router.get('/check/:student_id', subscriptionController.checkPass);
router.get('/', subscriptionController.getAllSubscriptions);

module.exports = router;
