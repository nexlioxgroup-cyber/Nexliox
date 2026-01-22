import { RBACService } from '../../src/application/services/RBACService';

class FakeRedis {
  store: Record<string,string> = {};
  async get(k:string){ return this.store[k] || null; }
}

describe('RBACService', () => {
  it('returns roles and evaluates permissions', async () => {
    const r = new FakeRedis() as any;
    r.store['roles:user1'] = JSON.stringify(['user']);
    r.store['roles:admin1'] = JSON.stringify(['admin']);

    const svc = new RBACService(r);

    const rolesUser = await svc.getUserRoles('user1');
    expect(rolesUser).toContain('user');

    const canUserDeleteOwn = await svc.can('user1','delete','dsr',{ownerId:'user1'});
    expect(canUserDeleteOwn).toBe(true);

    const canAdmin = await svc.can('admin1','delete','dsr',{});
    expect(canAdmin).toBe(true);
  });
});
