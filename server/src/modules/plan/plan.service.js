const planRepository = require('./plan.repository');
const planEngine = require('./plan.engine');

const getPlanByStudentId = async (studentId) => {
  let plan = await planRepository.findByStudentId(studentId);
  if (!plan) {
    plan = await planEngine.generatePlan(studentId);
    await planRepository.create(plan);
  }
  return plan;
};

const updatePlan = async (studentId, data) => {
  return await planRepository.updateByStudentId(studentId, data);
};

module.exports = {
  getPlanByStudentId,
  updatePlan,
};