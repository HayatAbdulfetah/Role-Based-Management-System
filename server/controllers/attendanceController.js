const Attendance = require('../models/Attendance');

const getAttendance = async (req, res) => {
  try {
    const attendanceRecords = await Attendance.find().populate('member', 'fullName division');
    res.status(200).json(attendanceRecords);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const markAttendance = async (req, res) => {
  try {
    const { member, date, status } = req.body;
    
    const attendance = await Attendance.create({
      member,
      date,
      status,
    });

    res.status(201).json(attendance);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateAttendance = async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    const updatedRecord = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json(updatedRecord);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getAttendance,
  markAttendance,
  updateAttendance,
};