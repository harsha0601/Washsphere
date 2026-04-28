const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

router.get('/', paymentController.getAllPayments);
router.put('/:id/status', paymentController.updatePaymentStatus);
router.post('/checkout', paymentController.checkout);

module.exports = router;
