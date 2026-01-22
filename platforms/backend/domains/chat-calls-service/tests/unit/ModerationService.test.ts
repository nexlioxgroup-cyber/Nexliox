import { InMemoryModerationRepository } from '../../src/infrastructure/repositories/InMemoryModerationRepository';
import { ModerationService } from '../../src/application/services/ModerationService';
import { localEventBus } from '../../src/utils/LocalEventBus';

describe('ModerationService', () => {
  test('report screenshot creates alert and emits event', async () => {
    const repo = new InMemoryModerationRepository();
    const svc = new ModerationService(repo);
    const events: any[] = [];
    localEventBus.on('moderation.alert.created', (a) => events.push(a));

    const alert = await svc.reportScreenshot('room-1', 'user-1', { ts: Date.now() });
    expect(alert).toHaveProperty('id');
    expect(alert.roomId).toBe('room-1');
    expect(alert.type).toBe('screenshot');
    expect(events.length).toBe(1);
    expect(events[0].id).toBe(alert.id);
  });

  test('duplicate screenshot report by same user within window returns same alert', async () => {
    const repo = new InMemoryModerationRepository();
    const svc = new ModerationService(repo);
    const a1 = await svc.reportScreenshot('room-2', 'user-x', {});
    const a2 = await svc.reportScreenshot('room-2', 'user-x', {});
    expect(a2.id).toBe(a1.id);
  });
});