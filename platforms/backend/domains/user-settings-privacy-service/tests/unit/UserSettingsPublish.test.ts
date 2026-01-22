import { UserSettingsService } from '../../src/application/services/UserSettingsService';
import { UserSettings } from '../../src/domain/models/UserSettings';

const mockUserSettingsRepository = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockConsentAuditRepository = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  deleteByUserId: jest.fn()
};

describe('UserSettingsService publish hooks', () => {
  it('publishes events on updateUserPrivacy', async () => {
    const fakeRedis = { get: jest.fn(), set: jest.fn(), del: jest.fn(), publish: jest.fn() } as any;
    const svc = new UserSettingsService(mockUserSettingsRepository as any, mockConsentAuditRepository as any, fakeRedis as any);

    mockUserSettingsRepository.findByUserId.mockResolvedValue(new UserSettings('u1', { search_visibility: true, feed_visibility: 'public', ad_personalization: true, data_sharing: false }, { email: { marketing: true, updates: true, security: true }, push: { messages: true, mentions: true, comments: true } }, { personalized_ads: true, third_party_sharing: false }, {}, {}, { privacy_policy: new Date(), terms_of_service: new Date(), ad_personalization: new Date(), data_sharing: new Date() }, new Date(), new Date()));
    mockUserSettingsRepository.update.mockResolvedValueArg = (x: any) => Promise.resolve(x);

    const privacy = { search_visibility: false, feed_visibility: 'private', ad_personalization: false, data_sharing: false };
    await svc.updateUserPrivacy('u1', privacy as any);

    expect(fakeRedis.publish).toHaveBeenCalled();
  });
});
