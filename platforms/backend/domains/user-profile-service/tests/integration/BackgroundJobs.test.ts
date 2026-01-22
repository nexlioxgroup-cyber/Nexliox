import { Pool } from 'pg';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { KYCStatusPoller } from '../../src/background-jobs/KYCStatusPoller';
import { ProfileMetricsSnapshotter } from '../../src/background-jobs/ProfileMetricsSnapshotter';
import { AuditLogCompactor } from '../../src/background-jobs/AuditLogCompactor';
import { ProfileCacheInvalidator } from '../../src/background-jobs/ProfileCacheInvalidator';

// Mock database pool
const mockPool = {
  query: jest.fn(),
} as unknown as Pool;

describe('Background Jobs Integration', () => {
  let profileRepository: PostgreSQLProfileRepository;
  let profileService: ProfileServiceImpl;
  let kycStatusPoller: KYCStatusPoller;
  let profileMetricsSnapshotter: ProfileMetricsSnapshotter;
  let auditLogCompactor: AuditLogCompactor;
  let profileCacheInvalidator: ProfileCacheInvalidator;

  beforeEach(() => {
    profileRepository = new PostgreSQLProfileRepository(mockPool);
    profileService = new ProfileServiceImpl(profileRepository);
    
    kycStatusPoller = new KYCStatusPoller(profileService);
    profileMetricsSnapshotter = new ProfileMetricsSnapshotter(profileService, profileRepository);
    auditLogCompactor = new AuditLogCompactor(profileService, profileRepository);
    profileCacheInvalidator = new ProfileCacheInvalidator(profileService, profileRepository);
  });

  afterEach(() => {
    // Stop all background jobs
    kycStatusPoller.stop();
    profileMetricsSnapshotter.stop();
    auditLogCompactor.stop();
    profileCacheInvalidator.stop();
    
    jest.clearAllMocks();
  });

  describe('KYCStatusPoller Integration', () => {
    it('should initialize and start successfully', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      kycStatusPoller.start(1000);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
    });
  });

  describe('ProfileMetricsSnapshotter Integration', () => {
    it('should initialize and start successfully', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      profileMetricsSnapshotter.start(1000);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
    });
  });

  describe('AuditLogCompactor Integration', () => {
    it('should initialize and start successfully', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      auditLogCompactor.start(1000);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
    });
  });

  describe('ProfileCacheInvalidator Integration', () => {
    it('should initialize and start successfully', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      profileCacheInvalidator.start(1000);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
    });
  });

  describe('Background Jobs Coordination', () => {
    it('should allow all jobs to run concurrently', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      kycStatusPoller.start(1000);
      profileMetricsSnapshotter.start(2000);
      auditLogCompactor.start(3000);
      profileCacheInvalidator.start(4000);
      
      // Should have been called 4 times, once for each job
      expect(setIntervalSpy).toHaveBeenCalledTimes(4);
    });

    it('should allow all jobs to be stopped', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      kycStatusPoller.start(1000);
      profileMetricsSnapshotter.start(2000);
      auditLogCompactor.start(3000);
      profileCacheInvalidator.start(4000);
      
      kycStatusPoller.stop();
      profileMetricsSnapshotter.stop();
      auditLogCompactor.stop();
      profileCacheInvalidator.stop();
      
      // Should have been called 4 times, once for each job
      expect(clearIntervalSpy).toHaveBeenCalledTimes(4);
    });
  });
});