const leaveRepository = require('./leave.repository');
const leaveLetterBuilder = require('./leave.letter-builder');

const submitLeave = async (data) => {
  const legacyLetter = await leaveLetterBuilder.buildLetter(data);
  const leaveData = {
    ...data,
    letter: legacyLetter,
    finalDrafts: data.finalDrafts || {},
    generatedDrafts: data.generatedDrafts || {},
    status: 'pending',
    submittedAt: new Date().toISOString(),
  };
  return await leaveRepository.create(leaveData);
};

const getLeavesByStudentId = async (studentId) => {
  return await leaveRepository.findByStudentId(studentId);
};

const getLeaveById = async (leaveId) => {
  return await leaveRepository.findById(leaveId);
};

const getAllLeaves = async () => {
  return await leaveRepository.findAll();
};

const updateLeaveStatus = async (leaveId, status) => {
  return await leaveRepository.updateStatus(leaveId, status);
};

module.exports = {
  submitLeave,
  getLeavesByStudentId,
  getLeaveById,
  getAllLeaves,
  updateLeaveStatus,
};
