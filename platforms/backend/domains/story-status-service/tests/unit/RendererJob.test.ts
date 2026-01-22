import { RendererJob } from '../../src/background-jobs/RendererJob';
import { AssetJobService } from '../../src/application/services/AssetJobService';
import { AssetService } from '../../src/application/services/AssetService';
import { AssetJob, JobType, JobStatus } from '../../src/domain/models';

// Mock services
const mockAssetJobService = {
  getJobsByStatus: jest.fn(),
  startJob: jest.fn(),
  completeJob: jest.fn(),
  failJob: jest.fn()
};

const mockAssetService = {};

describe('RendererJob', () => {
  let rendererJob: RendererJob;

  beforeEach(() => {
    rendererJob = new RendererJob(
      mockAssetJobService as unknown as AssetJobService,
      mockAssetService as unknown as AssetService
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('processPendingRenderJobs', () => {
    it('should process pending render jobs successfully', async () => {
      const jobs: AssetJob[] = [
        {
          id: 'job1',
          jobType: JobType.RENDER,
          status: JobStatus.PENDING,
          createdAt: new Date()
        },
        {
          id: 'job2',
          jobType: JobType.RENDER,
          status: JobStatus.PENDING,
          createdAt: new Date()
        }
      ];
      
      mockAssetJobService.getJobsByStatus.mockResolvedValue(jobs);
      mockAssetJobService.startJob.mockResolvedValue(undefined);
      mockAssetJobService.completeJob.mockResolvedValue(undefined);
      
      await rendererJob.processPendingRenderJobs();
      
      expect(mockAssetJobService.getJobsByStatus).toHaveBeenCalledWith(JobStatus.PENDING);
      expect(mockAssetJobService.startJob).toHaveBeenCalledTimes(2);
      expect(mockAssetJobService.startJob).toHaveBeenCalledWith('job1');
      expect(mockAssetJobService.startJob).toHaveBeenCalledWith('job2');
      expect(mockAssetJobService.completeJob).toHaveBeenCalledTimes(2);
      expect(mockAssetJobService.completeJob).toHaveBeenCalledWith('job1');
      expect(mockAssetJobService.completeJob).toHaveBeenCalledWith('job2');
    });
    
    it('should filter out non-render jobs', async () => {
      const jobs: AssetJob[] = [
        {
          id: 'job1',
          jobType: JobType.RENDER,
          status: JobStatus.PENDING,
          createdAt: new Date()
        },
        {
          id: 'job2',
          jobType: JobType.LICENSE_CHECK,
          status: JobStatus.PENDING,
          createdAt: new Date()
        },
        {
          id: 'job3',
          jobType: JobType.OPTIMIZE,
          status: JobStatus.PENDING,
          createdAt: new Date()
        }
      ];
      
      mockAssetJobService.getJobsByStatus.mockResolvedValue(jobs);
      mockAssetJobService.startJob.mockResolvedValue(undefined);
      mockAssetJobService.completeJob.mockResolvedValue(undefined);
      
      await rendererJob.processPendingRenderJobs();
      
      expect(mockAssetJobService.startJob).toHaveBeenCalledTimes(1);
      expect(mockAssetJobService.startJob).toHaveBeenCalledWith('job1');
      expect(mockAssetJobService.completeJob).toHaveBeenCalledTimes(1);
      expect(mockAssetJobService.completeJob).toHaveBeenCalledWith('job1');
    });
    
    it('should fail job if rendering fails', async () => {
      const job: AssetJob = {
        id: 'job1',
        jobType: JobType.RENDER,
        status: JobStatus.PENDING,
        createdAt: new Date()
      };
      
      mockAssetJobService.getJobsByStatus.mockResolvedValue([job]);
      mockAssetJobService.startJob.mockResolvedValue(undefined);
      mockAssetJobService.completeJob.mockRejectedValue(new Error('Render failed'));
      mockAssetJobService.failJob.mockResolvedValue(undefined);
      
      await rendererJob.processPendingRenderJobs();
      
      expect(mockAssetJobService.failJob).toHaveBeenCalledWith('job1');
    });
    
    it('should handle errors gracefully', async () => {
      mockAssetJobService.getJobsByStatus.mockRejectedValue(new Error('Database error'));
      
      await rendererJob.processPendingRenderJobs();
      
      // Should not throw an error
      expect(true).toBe(true);
    });
  });
});