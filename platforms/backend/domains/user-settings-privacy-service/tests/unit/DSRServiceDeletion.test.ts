import { DSRService } from '../../src/application/services/DSRService';

class FakeRedis {
  store: Record<string, string> = {};
  async get(k: string) { return this.store[k] || null; }
  async set(k: string, v: string, ttl?: number) { this.store[k]=v; }
  async del(k: string) { delete this.store[k]; }
  async exists(k: string) { return this.store[k] ? 1 : 0; }
}

class FakeRepo {
  created: any[] = [];
  async create(r:any){ this.created.push(r); return r; }
  async findById(id:string){ return null; }
  async findByUserId(userId:string){ return []; }
  async update(r:any){ return r; }
}

describe('DSRService deletion verification', () => {
  it('generates a token and requires it for deletion request', async () => {
    const redis = new FakeRedis() as any;
    const dsrRepo = new FakeRepo() as any;
    const userRepo = new FakeRepo() as any;
    const consentRepo = new FakeRepo() as any;

    const svc = new DSRService(dsrRepo, userRepo, consentRepo, redis);

    const token = await svc.generateDeletionVerification('user1', 60);
    expect(typeof token).toBe('string');

    // calling requestDelete with wrong token should throw
    let thrown = false;
    try {
      await svc.requestDelete('user1', {}, 'wrongtoken');
    } catch (err) {
      thrown = true;
    }
    expect(thrown).toBe(true);

    // calling with correct token should create request
    const req = await svc.requestDelete('user1', {}, token);
    expect(req).toBeDefined();
    expect(dsrRepo.created.length).toBe(1);
  });
});
