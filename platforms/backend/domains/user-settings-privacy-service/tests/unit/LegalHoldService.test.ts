import { createLegalHoldService } from '../../src/infrastructure/services/LegalHoldService';

class FakeRedis {
  store: Record<string,string> = {};
  async exists(k:string){ return this.store[k] ? 1 : 0; }
}

describe('LegalHoldService', ()=>{
  it('detects legal hold in redis', async ()=>{
    const r = new FakeRedis() as any;
    r.store['legal_hold:user1'] = '1';
    const svc = createLegalHoldService(r);
    const res = await svc.hasLegalHold('user1');
    expect(res).toBeTruthy();
    const res2 = await svc.hasLegalHold('user2');
    expect(res2).toBeFalsy();
  });
});
