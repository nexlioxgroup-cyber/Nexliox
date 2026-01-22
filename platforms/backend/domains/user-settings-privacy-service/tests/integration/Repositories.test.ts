import { Pool } from 'pg';
import { PostgresUserSettingsRepository } from '../../src/infrastructure/repositories/PostgresUserSettingsRepository';
import { PostgresDSRRepository } from '../../src/infrastructure/repositories/PostgresDSRRepository';
import { PostgresConsentAuditRepository } from '../../src/infrastructure/repositories/PostgresConsentAuditRepository';
import { UserSettings } from '../../src/domain/models/UserSettings';
import { DSRRequest } from '../../src/domain/models/DSRRequest';
import { ConsentAudit } from '../../src/domain/models/ConsentAudit';

// Mock the database pool
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery
} as unknown as Pool;

describe('PostgreSQL Repositories', () => {
  describe('PostgresUserSettingsRepository', () => {
    let repository: PostgresUserSettingsRepository;

    beforeEach(() => {
      repository = new PostgresUserSettingsRepository(mockPool);
      mockQuery.mockClear();
    });

    describe('findByUserId', () => {
      it('should return user settings when found', async () => {
        const userId = 'user-123';
        const mockRow = {
          user_id: userId,
          privacy: { search_visibility: true },
          notifications: { email: { marketing: true } },
          ad_prefs: { personalized_ads: true },
          feature_flags: {},
          connected_accounts: {},
          consent_timestamps: { privacy_policy: new Date() },
          created_at: new Date(),
          updated_at: new Date()
        };

        mockQuery.mockResolvedValue({ rows: [mockRow] });

        const result = await repository.findByUserId(userId);

        expect(result).toBeInstanceOf(UserSettings);
        expect(mockQuery).toHaveBeenCalledWith(
          expect.stringContaining('SELECT'),
          [userId]
        );
      });

      it('should return null when user settings not found', async () => {
        const userId = 'user-123';
        mockQuery.mockResolvedValue({ rows: [] });

        const result = await repository.findByUserId(userId);

        expect(result).toBeNull();
        expect(mockQuery).toHaveBeenCalledWith(
          expect.stringContaining('SELECT'),
          [userId]
        );
      });
    });
  });

  describe('PostgresDSRRepository', () => {
    let repository: PostgresDSRRepository;

    beforeEach(() => {
      repository = new PostgresDSRRepository(mockPool);
      mockQuery.mockClear();
    });

    describe('findById', () => {
      it('should return DSR request when found', async () => {
        const requestId = 'request-123';
        const mockRow = {
          id: requestId,
          user_id: 'user-123',
          type: 'export',
          scope: {},
          status: 'pending',
          requested_at: new Date(),
          completed_at: null,
          region: 'global'
        };

        mockQuery.mockResolvedValue({ rows: [mockRow] });

        const result = await repository.findById(requestId);

        expect(result).toBeInstanceOf(DSRRequest);
        expect(mockQuery).toHaveBeenCalledWith(
          expect.stringContaining('SELECT'),
          [requestId]
        );
      });

      it('should return null when DSR request not found', async () => {
        const requestId = 'request-123';
        mockQuery.mockResolvedValue({ rows: [] });

        const result = await repository.findById(requestId);

        expect(result).toBeNull();
        expect(mockQuery).toHaveBeenCalledWith(
          expect.stringContaining('SELECT'),
          [requestId]
        );
      });
    });
  });

  describe('PostgresConsentAuditRepository', () => {
    let repository: PostgresConsentAuditRepository;

    beforeEach(() => {
      repository = new PostgresConsentAuditRepository(mockPool);
      mockQuery.mockClear();
    });

    describe('findByUserId', () => {
      it('should return consent audit records', async () => {
        const userId = 'user-123';
        const mockRows = [{
          id: 'audit-123',
          user_id: userId,
          action: 'settings_updated',
          details: {},
          timestamp: new Date()
        }];

        mockQuery.mockResolvedValue({ rows: mockRows });

        const result = await repository.findByUserId(userId);

        expect(result).toHaveLength(1);
        expect(result[0]).toBeInstanceOf(ConsentAudit);
        expect(mockQuery).toHaveBeenCalledWith(
          expect.stringContaining('SELECT'),
          [userId, 100, 0]
        );
      });
    });
  });
});