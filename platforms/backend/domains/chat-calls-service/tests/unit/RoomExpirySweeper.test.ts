import { RoomExpirySweeper } from '../../src/background-jobs/RoomExpirySweeper';
import { RoomService } from '../../src/application/services/RoomService';
import { localEventBus } from '../../src/utils/LocalEventBus';

class MockRoomRepo {
  private rooms: any[] = [];
  async create(r: any) { this.rooms.push(r); return r; }
  async expireRoomsDue(now: Date) { const expired = []; for (const r of this.rooms) { if (r.active && r.expiresAt && new Date(r.expiresAt) < now) { r.active = false; expired.push(r); } } return expired; }
}

describe('RoomExpirySweeper', () => {
  test('emits room.expired when rooms expire', async () => {
    const repo = new MockRoomRepo();
    const svc = new RoomService(repo as any);
    await repo.create({ id: 'r1', active: true, expiresAt: new Date(Date.now() - 1000) });

    const sweeper = new RoomExpirySweeper(svc, 10);

    const handler = jest.fn();
    localEventBus.once('room.expired', handler);

    await sweeper['run'](); // call private run via bracket access

    expect(handler).toHaveBeenCalled();
  });
});
