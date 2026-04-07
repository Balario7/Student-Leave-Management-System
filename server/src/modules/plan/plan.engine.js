const aiService = require('../ai/ai.service');

const generatePlan = async (studentId) => {
  // Use AI to generate study plan
  const plan = await aiService.generateStudyPlan(studentId);
  return {
    studentId,
    plan: plan,
  };
};

module.exports = {
  generatePlan,
};