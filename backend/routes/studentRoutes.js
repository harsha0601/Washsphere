const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');

router.get('/', studentController.getAllStudents);
router.post('/', studentController.addStudent);
router.post('/bulk', studentController.bulkAddStudents);
router.delete('/:id', studentController.deleteStudent);
router.post('/bulk-delete', studentController.bulkDeleteStudents);
router.put('/:id', studentController.updateStudent);

module.exports = router;
