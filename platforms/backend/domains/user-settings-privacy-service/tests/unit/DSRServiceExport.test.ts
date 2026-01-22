import { DSRService } from '../../src/application/services/DSRService';
import { promises as fs } from 'fs';

class FakeRedis {
  store: Record<string, string> = {};
  async get(k: string) { return this.store[k] || null; }
  async set(k: string, v: string, ttl?: number) { this.store[k] = v; }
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

describe('DSRService export packaging', () => {
  it('creates and writes export package to disk and registers metadata', async () => {
    const redis = new FakeRedis() as any;
    const dsrRepo = new FakeRepo() as any;
    const userRepo = new FakeRepo() as any;
    const consentRepo = new FakeRepo() as any;

    const svc = new DSRService(dsrRepo, userRepo, consentRepo, redis);

    // create a mock request
    const req = await svc.requestExport('user1', {});
    expect(req).toBeDefined();
    // process export
    // ensure exports directory exists
    const exportsDir = require('path').join(process.cwd(),'exports');
    try { await fs.rm(exportsDir, { recursive: true, force: true }); } catch {}
    await svc.processExport(req.id);

    // check metadata in redis
    const meta = await redis.get(`export_package:${req.id}`);
    expect(meta).toBeDefined();
    const m = JSON.parse(meta);
    const filePath = require('path').join(process.cwd(), m.storage_path);
    const exists = await fs.stat(filePath).then(()=>true).catch(()=>false);
    expect(exists).toBe(true);
  }, 20000);
});
