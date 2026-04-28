const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');

router.post('/', requestController.createRequest);
router.get('/', requestController.getAllRequests);
router.put('/:id/status', requestController.updateRequestStatus);
router.get('/student/:id', requestController.getStudentRequests);
router.get('/student/:id/frequent', requestController.getFrequentClothes);

module.exports = router;
