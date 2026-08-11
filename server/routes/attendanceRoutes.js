const express = require('express');
const router = express.Router();
const {
  getAttendance,
  markAttendance,
  updateAttendance,
} = require('../controllers/attendanceController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('Admin', 'Supervisor'));

router.route('/')
  .get(getAttendance)
  .post(markAttendance);

router.route('/:id')
  .put(updateAttendance);

module.exports = router;