import { LicenseCheckerJob } from '../../src/background-jobs/LicenseCheckerJob';
import { AssetJobService } from '../../src/application/services/AssetJobService';
import { AssetService } from '../../src/application/services/AssetService';
import { AssetJob, JobType, JobStatus } from '../../src/domain/models';

// Mock services
const mockAssetJobService = {
  getJobsByStatus: jest.fn(),
  startJob: jest.fn(),
  completeJob: jest.fn(),
  failJob: jest.fn(),
  getJobById: jest.fn(),
  updateJob: jest.fn(),
};

const mockAssetService = {
  getAssetById: jest.fn(),
};

describe('LicenseCheckerJob', () => {
  let licenseCheckerJob: LicenseCheckerJob;

  beforeEach(() => {
    licenseCheckerJob = new LicenseCheckerJob(
      mockAssetJobService as unknown as AssetJobService,
      mockAssetService as unknown as AssetService
    );
    
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('processPendingLicenseChecks', () => {
    it('should process pending license check jobs successfully', async () => {
      const mockJobs: AssetJob[] = [
        {
          id: 'job1',
          jobType: JobType.LICENSE_CHECK,
          status: JobStatus.PENDING,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'job2',
          jobType: JobType.LICENSE_CHECK,
          status: JobStatus.PENDING,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockAssetJobService.getJobsByStatus.mockResolvedValue(mockJobs);
      mockAssetJobService.getJobById.mockResolvedValue({
        id: 'job1',
        jobType: JobType.LICENSE_CHECK,
        status: JobStatus.PROCESSING,
        jobData: { assetId: 'asset1' },
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockAssetService.getAssetById.mockResolvedValue({
        id: 'asset1',
        storageRef: 'storage-ref',
        licenseInfo: {
          status: 'approved',
          allowedRegions: ['global'],
          expirationDate: new Date(Date.now() + 86400000), // Tomorrow
        },
        createdAt: new Date(),
      });
      mockAssetJobService.updateJob.mockImplementation(job => Promise.resolve(job));

      await licenseCheckerJob.processPendingLicenseChecks();

      expect(mockAssetJobService.getJobsByStatus).toHaveBeenCalledWith(JobStatus.PENDING);
      expect(mockAssetJobService.startJob).toHaveBeenCalledTimes(2);
      expect(mockAssetJobService.completeJob).toHaveBeenCalledTimes(2);
      expect(mockAssetJobService.failJob).not.toHaveBeenCalled();
    });

    it('should fail jobs with invalid license information', async () => {
      const mockJobs: AssetJob[] = [
        {
          id: 'job1',
          jobType: JobType.LICENSE_CHECK,
          status: JobStatus.PENDING,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockAssetJobService.getJobsByStatus.mockResolvedValue(mockJobs);
      mockAssetJobService.getJobById.mockResolvedValue({
        id: 'job1',
        jobType: JobType.LICENSE_CHECK,
        status: JobStatus.PROCESSING,
        jobData: { assetId: 'asset1' },
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      mockAssetService.getAssetById.mockResolvedValue({
        id: 'asset1',
        storageRef: 'storage-ref',
        licenseInfo: {
          status: 'expired',
        },
        createdAt: new Date(),
      });

      await licenseCheckerJob.processPendingLicenseChecks();

      expect(mockAssetJobService.getJobsByStatus).toHaveBeenCalledWith(JobStatus.PENDING);
      expect(mockAssetJobService.startJob).toHaveBeenCalledWith('job1');
      expect(mockAssetJobService.failJob).toHaveBeenCalledWith('job1');
    });
  });

  describe('start and stop', () => {
    it('should start and stop the job correctly', () => {
      // Start the job
      licenseCheckerJob.start();
      
      // Try to start again - should log a warning
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      licenseCheckerJob.start();
      expect(consoleWarnSpy).toHaveBeenCalledWith('LicenseCheckerJob is already running');
      
      // Stop the job
      licenseCheckerJob.stop();
      
      consoleWarnSpy.mockRestore();
    });
  });
});