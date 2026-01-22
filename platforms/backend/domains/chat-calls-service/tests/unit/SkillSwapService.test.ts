import { InMemorySkillSwapRepository } from '../../src/infrastructure/repositories/InMemorySkillSwapRepository';
import { SkillSwapService } from '../../src/application/services/SkillSwapService';

describe('SkillSwapService', () => {
  test('create and join session', async () => {
    const repo = new InMemorySkillSwapRepository();
    const svc = new SkillSwapService(repo);
    const s = await svc.createSession({ hostId: 'h1', title: 'Teach JS', startsAt: new Date().toISOString(), durationMinutes: 60 });
    expect(s.id).toBeTruthy();
    const joined = await svc.joinSession(s.id, 'u1');
    expect(joined.participants.length).toBe(1);
  });

  test('enforce participants limit', async () => {
    const repo = new InMemorySkillSwapRepository();
    const svc = new SkillSwapService(repo);
    const s = await svc.createSession({ hostId: 'h2', title: 'Teach TS', startsAt: new Date().toISOString(), durationMinutes: 30, participantsLimit: 1 });
    await svc.joinSession(s.id, 'u1');
    await expect(svc.joinSession(s.id, 'u2')).rejects.toThrow('Full');
  });
});