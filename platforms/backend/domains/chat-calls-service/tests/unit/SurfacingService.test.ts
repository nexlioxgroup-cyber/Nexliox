import { SurfacingService } from '../../src/application/services/SurfacingService';

describe('SurfacingService', () => {
  test('records activity in-memory and computes trending', async () => {
    const svc = new SurfacingService();
    await svc.recordActivity('r1', 5);
    await svc.recordActivity('r2', 3);
    await svc.recordActivity('r3', 10);
    const top = await svc.computeTrending(2);
    expect(top.length).toBe(2);
    expect(top[0]).toBe('r3');
    expect(top[1]).toBe('r1');
  });
});