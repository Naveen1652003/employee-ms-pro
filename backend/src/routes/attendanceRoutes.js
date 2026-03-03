const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

router.get('/', attendanceController.getAllAttendance);
router.get('/daily', attendanceController.getDailyStatus);
router.get('/employee/:employeeId', attendanceController.getAttendanceByEmployee);
router.post('/mark', attendanceController.markAttendance);

module.exports = router;
