import { RoomService } from '../../src/application/services/RoomService';

class InMemoryRoomRepo {
  private store: any[] = [];

  async create(room: any) {
    const r = { id: `${this.store.length + 1}`, createdAt: new Date(), ...room };
    this.store.push(r);
    return r;
  }

  async findById(id: string) {
    return this.store.find((s) => s.id === id) || null;
  }

  async findActiveRooms() {
    return this.store.filter((s) => s.active);
  }

  async update(id: string, updates: any) {
    const idx = this.store.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Not found');
    this.store[idx] = { ...this.store[idx], ...updates };
    return this.store[idx];
  }

  async expireRoomsDue(now: Date) {
    const expired = [];
    for (const r of this.store) {
      if (r.active && r.expiresAt && new Date(r.expiresAt) < now) {
        r.active = false;
        expired.push(r);
      }
    }
    return expired;
  }

  async findRoomsByLocation(lat: number, lng: number, radiusMeters: number) {
    // filter by metadata.discoverable !== false
    function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
      const R = 6371000; // meters
      const toRad = (v: number) => (v * Math.PI) / 180;
      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    }

    return this.store.filter((s) => {
      if (!s.active) return false;
      if (s.latitude === undefined || s.longitude === undefined) return false;
      if (s.metadata && s.metadata.discoverable === false) return false;
      const dist = haversine(lat, lng, s.latitude, s.longitude);
      const roomRadius = s.radius || 0;
      return dist <= radiusMeters || (s.radius && s.radius >= dist);
    });
  }
}

describe('RoomService', () => {
  let repo: any;
  let svc: RoomService;

  beforeEach(() => {
    repo = new InMemoryRoomRepo();
    svc = new RoomService(repo);
  });

  test('creates a room', async () => {
    const r = await svc.createRoom({
      name: 'Test Room',
      hostId: 'user-1',
      type: 'time-bound',
      participants: [],
      active: true,
    } as any);

    expect(r).toHaveProperty('id');
    expect(r.hostId).toBe('user-1');
  });

  test('assigns default TTL of 5 minutes if expiresAt omitted', async () => {
    const before = Date.now();
    const r = await svc.createRoom({ name: 'D', hostId: 'u1', type: 'time-bound', participants: [] } as any);
    expect(r.expiresAt).toBeDefined();
    const expiresMs = new Date((r as any).expiresAt).getTime();
    const expected = before + 5 * 60 * 1000;
    // allow a 2s slack
    expect(Math.abs(expiresMs - expected)).toBeLessThan(2000);
  });

  test('caps TTL to max (24h) when provided longer', async () => {
    const farFuture = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    const r = await svc.createRoom({ name: 'C', hostId: 'u2', type: 'time-bound', participants: [], expiresAt: farFuture } as any);
    expect(r.expiresAt).toBeDefined();
    const maxAllowed = new Date(Date.now() + 24 * 60 * 60 * 1000).getTime();
    const actual = new Date((r as any).expiresAt).getTime();
    // actual should be <= maxAllowed + small slack (2s)
    expect(actual).toBeLessThanOrEqual(maxAllowed + 2000);
  });

  test('expires due rooms', async () => {
    const now = new Date();
    await repo.create({ name: 'A', hostId: 'u1', type: 'time-bound', participants: [], expiresAt: new Date(now.getTime() - 60000), active: true });
    await repo.create({ name: 'B', hostId: 'u2', type: 'time-bound', participants: [], expiresAt: new Date(now.getTime() + 60000), active: true });

    const expired = await svc.expireDueRooms(new Date());
    expect(expired.length).toBe(1);
    expect(expired[0].name).toBe('A');
  });

  test('generate and validate join token', async () => {
    const created = await repo.create({ name: 'T', hostId: 'u1', type: 'time-bound', participants: [], active: true, isOneTap: true });
    const res = await svc.generateJoinToken(created.id, 2);
    const token = (res as any).token;
    expect(token).toBeTruthy();
    const valid = await svc.validateJoinToken(created.id, token);
    expect(valid).toBe(true);
    // token should be invalid after used
    const validAgain = await svc.validateJoinToken(created.id, token);
    expect(validAgain).toBe(false);
  });

  test('join token generation restricted to one-tap rooms and TTL capped', async () => {
    const notOneTap = await repo.create({ name: 'NoToken', hostId: 'u3', type: 'time-bound', participants: [], active: true, isOneTap: false });
    await expect(svc.generateJoinToken(notOneTap.id, 60)).rejects.toThrow('Join tokens allowed only for one-tap rooms');

    const oneTap = await repo.create({ name: 'YesToken', hostId: 'u4', type: 'time-bound', participants: [], active: true, isOneTap: true });
    const res = await svc.generateJoinToken(oneTap.id, 60 * 60); // 1 hour exceed cap
    const expires = new Date((res as any).expiresAt).getTime();
    const maxAllowed = Date.now() + 15 * 60 * 1000;
    expect(expires).toBeLessThanOrEqual(maxAllowed + 2000);
  });

  test('findRoomsByLocation respects discoverable flag and radius', async () => {
    // center is 0,0
    await repo.create({ name: 'Visible', hostId: 'hv', type: 'hangout', participants: [], latitude: 0.001, longitude: 0.001, radius: null, active: true });
    await repo.create({ name: 'Hidden', hostId: 'hh', type: 'hangout', participants: [], latitude: 0.0015, longitude: 0.0015, radius: null, active: true, metadata: { discoverable: false } });

    const results = await svc.getActiveRoomsNearLocation(0, 0, 200);
    expect(results.some(r => r.name === 'Visible')).toBe(true);
    expect(results.some(r => r.name === 'Hidden')).toBe(false);
  });
});
