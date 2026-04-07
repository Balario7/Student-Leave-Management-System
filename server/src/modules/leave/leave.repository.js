const fs = require('fs').promises;
const path = require('path');
const { generateId } = require('../../shared/utils/ids');

const LEAVES_FILE = path.join(__dirname, '../../data/leaves.json');

const readLeaves = async () => {
  try {
    const data = await fs.readFile(LEAVES_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const writeLeaves = async (leaves) => {
  await fs.writeFile(LEAVES_FILE, JSON.stringify(leaves, null, 2));
};

const findByStudentId = async (studentId) => {
  const leaves = await readLeaves();
  return leaves.filter(l => l.studentId === studentId);
};

const findById = async (id) => {
  const leaves = await readLeaves();
  return leaves.find((leave) => leave.id === id);
};

const findAll = async () => {
  return await readLeaves();
};

const updateStatus = async (id, status) => {
  const leaves = await readLeaves();
  const index = leaves.findIndex(l => l.id === id);
  if (index !== -1) {
    leaves[index].status = status;
    leaves[index].updatedAt = new Date().toISOString();
    await writeLeaves(leaves);
    return leaves[index];
  }
  return null;
};

const create = async (data) => {
  const leaves = await readLeaves();
  const newLeave = { id: generateId(), ...data };
  leaves.push(newLeave);
  await writeLeaves(leaves);
  return newLeave;
};

module.exports = {
  findByStudentId,
  findById,
  findAll,
  updateStatus,
  create,
};
