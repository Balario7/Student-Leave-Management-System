const leaveService = require('./leave.service');

const submitLeave = async (req, res) => {
  try {
    const leave = await leaveService.submitLeave(req.body);
    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getLeaves = async (req, res) => {
  try {
    const leaves = await leaveService.getLeavesByStudentId(req.params.studentId);
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getLeave = async (req, res) => {
  try {
    const leave = await leaveService.getLeaveById(req.params.leaveId);
    if (!leave) {
      res.status(404).json({ error: 'Leave application not found' });
      return;
    }
    res.json(leave);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllLeaves = async (req, res) => {
  try {
    const leaves = await leaveService.getAllLeaves();
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const leave = await leaveService.updateLeaveStatus(
      req.params.leaveId,
      req.body.status,
    );
    res.json(leave);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  submitLeave,
  getLeaves,
  getLeave,
  getAllLeaves,
  updateLeaveStatus,
};
