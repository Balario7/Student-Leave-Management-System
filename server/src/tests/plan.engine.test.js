const planEngine = require('../modules/plan/plan.engine');

describe('Plan Engine', () => {
  test('should generate a plan', async () => {
    const plan = await planEngine.generatePlan('student1');
    expect(plan).toBeDefined();
  });
});