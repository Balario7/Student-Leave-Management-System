const fs = require('fs').promises;
const path = require('path');

const PLANS_FILE = path.join(__dirname, '../../data/plans.json');

const readPlans = async () => {
  try {
    const data = await fs.readFile(PLANS_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const writePlans = async (plans) => {
  await fs.writeFile(PLANS_FILE, JSON.stringify(plans, null, 2));
};

const findByStudentId = async (studentId) => {
  const plans = await readPlans();
  return plans.find(p => p.studentId === studentId);
};

const updateByStudentId = async (studentId, data) => {
  const plans = await readPlans();
  const index = plans.findIndex(p => p.studentId === studentId);
  if (index !== -1) {
    plans[index] = { ...plans[index], ...data };
    await writePlans(plans);
    return plans[index];
  } else {
    const newPlan = { studentId, ...data };
    plans.push(newPlan);
    await writePlans(plans);
    return newPlan;
  }
};

const create = async (data) => {
  const plans = await readPlans();
  plans.push(data);
  await writePlans(plans);
  return data;
};

module.exports = {
  findByStudentId,
  updateByStudentId,
  create,
};