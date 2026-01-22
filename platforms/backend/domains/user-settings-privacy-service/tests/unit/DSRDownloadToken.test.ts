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

describe('DSRService download token', () => {
  it('generates token and validates download token', async () => {
    const redis = new FakeRedis() as any;
    const dsrRepo = new FakeRepo() as any;
    const userRepo = new FakeRepo() as any;
    const consentRepo = new FakeRepo() as any;

    const svc = new DSRService(dsrRepo, userRepo, consentRepo, redis);

    const req = await svc.requestExport('userX', {});
    const exportsDir = require('path').join(process.cwd(),'exports');
    try { await fs.rm(exportsDir, { recursive: true, force: true }); } catch {}
    await svc.processExport(req.id);

    const meta = JSON.parse(await redis.get(`export_package:${req.id}`));
    expect(meta).toBeDefined();

    const token = await svc.generateExportDownloadToken(req.id, 'userX', 60);
    expect(typeof token).toBe('string');

    const storagePath = await svc.validateAndConsumeDownloadToken(token);
    expect(storagePath).toEqual(meta.storage_path);

    // second use should fail
    await expect(svc.validateAndConsumeDownloadToken(token)).rejects.toThrow();
  });
});
