import { UserSettingsService } from '../../src/application/services/UserSettingsService';
import { createAESCryptoService } from '../../src/infrastructure/services/AESCryptoService';

const fakeRepo = {
  findByUserId: jest.fn().mockResolvedValue(null),
  create: jest.fn().mockImplementation((s) => Promise.resolve(s)),
  update: jest.fn().mockImplementation((s) => Promise.resolve(s))
};

const fakeConsent = { create: jest.fn().mockResolvedValue(true) };

const fakeRedis = { get: jest.fn(), set: jest.fn(), del: jest.fn(), exists: jest.fn() };

describe('UserSettingsService encryption', () => {
  it('encrypts connected account tokens when linking', async () => {
    const secret = 'abcdefghijklmnopqrstuvwxyz012345';
    const aes = createAESCryptoService(secret);

    const svc = new UserSettingsService(fakeRepo as any, fakeConsent as any, fakeRedis as any, aes as any);

    const account = {
      account_id: 'acct-1',
      token: 'plain-token-123',
      expires_at: new Date(Date.now() + 3600000)
    } as any;

    const result = await svc.linkAccount('user1', 'github', account);

    // The repository update should have been called
    expect(fakeRepo.update).toHaveBeenCalled();

    // Extract stored account
    const stored = (await fakeRepo.update.mock.calls[0][0]).connected_accounts['github'];
    expect(stored).toBeDefined();
    expect(stored.token).not.toEqual('plain-token-123');

    // Decrypt and verify
    const decrypted = aes.decrypt(stored.token);
    expect(decrypted).toEqual('plain-token-123');
  });
});
