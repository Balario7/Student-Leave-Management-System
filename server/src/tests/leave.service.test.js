const leaveService = require('../modules/leave/leave.service');

describe('Leave Service', () => {
  test('should submit leave', async () => {
    const data = { studentId: '1', reason: 'Sick' };
    const leave = await leaveService.submitLeave(data);
    expect(leave).toBeDefined();
  });
});