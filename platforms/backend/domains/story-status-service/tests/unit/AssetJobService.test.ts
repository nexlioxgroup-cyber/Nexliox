import { AssetJobServiceImpl } from '../../src/application/services/AssetJobServiceImpl';
import { AssetJob, JobStatus } from '../../src/domain/models';

// Mock repositories
const mockAssetJobRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByStatus: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

describe('AssetJobService', () => {
  let assetJobService: AssetJobServiceImpl;

  beforeEach(() => {
    assetJobService = new AssetJobServiceImpl(
      mockAssetJobRepository as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('createJob', () => {
    it('should create an asset job with pending status', async () => {
      const jobData = {
        jobType: 'render' as any,
        workerId: 'worker123'
      } as any;
      
      const expectedJob = {
        id: '',
        createdAt: new Date(),
        jobType: 'render' as any,
        status: JobStatus.PENDING,
        workerId: 'worker123'
      };
      
      mockAssetJobRepository.create.mockResolvedValue({
        ...expectedJob,
        id: 'job123'
      });
      
      const result = await assetJobService.createJob(jobData);
      
      expect(result.id).toEqual('job123');
      expect(result.status).toEqual(JobStatus.PENDING);
    });
  });

  describe('getJobById', () => {
    it('should return a job by ID', async () => {
      const job = {
        id: 'job123',
        jobType: 'render' as any,
        status: JobStatus.PENDING,
        workerId: 'worker123',
        createdAt: new Date()
      };
      
      mockAssetJobRepository.findById.mockResolvedValue(job);
      
      const result = await assetJobService.getJobById('job123');
      
      expect(result).toEqual(job);
      expect(mockAssetJobRepository.findById).toHaveBeenCalledWith('job123');
    });

    it('should return null if job is not found', async () => {
      mockAssetJobRepository.findById.mockResolvedValue(null);
      
      const result = await assetJobService.getJobById('nonexistent');
      
      expect(result).toBeNull();
    });
  });

  describe('getJobsByStatus', () => {
    it('should return jobs by status', async () => {
      const jobs = [
        {
          id: 'job1',
          jobType: 'render' as any,
          status: JobStatus.PENDING,
          workerId: 'worker1',
          createdAt: new Date()
        },
        {
          id: 'job2',
          jobType: 'transcode' as any,
          status: JobStatus.PENDING,
          workerId: 'worker2',
          createdAt: new Date()
        }
      ];
      
      mockAssetJobRepository.findByStatus.mockResolvedValue(jobs);
      
      const result = await assetJobService.getJobsByStatus(JobStatus.PENDING);
      
      expect(result).toEqual(jobs);
      expect(mockAssetJobRepository.findByStatus).toHaveBeenCalledWith(JobStatus.PENDING);
    });
  });

  describe('updateJob', () => {
    it('should update a job', async () => {
      const job = {
        id: 'job123',
        jobType: 'render' as any,
        status: JobStatus.PROCESSING,
        workerId: 'worker123',
        createdAt: new Date()
      };
      
      mockAssetJobRepository.update.mockResolvedValue(job);
      
      const result = await assetJobService.updateJob(job);
      
      expect(result).toEqual(job);
      expect(mockAssetJobRepository.update).toHaveBeenCalledWith(job);
    });

    it('should throw an error if job ID is missing', async () => {
      const job = {
        jobType: 'render' as any,
        status: JobStatus.PROCESSING,
        workerId: 'worker123',
        createdAt: new Date()
      } as any;
      
      await expect(assetJobService.updateJob(job))
        .rejects
        .toThrow('Job ID is required');
    });
  });

  describe('deleteJob', () => {
    it('should delete a job', async () => {
      await assetJobService.deleteJob('job123');
      
      expect(mockAssetJobRepository.delete).toHaveBeenCalledWith('job123');
    });
  });

  describe('startJob', () => {
    it('should start a job by setting status to PROCESSING', async () => {
      const job = {
        id: 'job123',
        jobType: 'render' as any,
        status: JobStatus.PENDING,
        workerId: 'worker123',
        createdAt: new Date()
      };
      
      mockAssetJobRepository.findById.mockResolvedValue(job);
      mockAssetJobRepository.update.mockResolvedValue({
        ...job,
        status: JobStatus.PROCESSING
      });
      
      const result = await assetJobService.startJob('job123');
      
      expect(result.status).toEqual(JobStatus.PROCESSING);
      expect(mockAssetJobRepository.findById).toHaveBeenCalledWith('job123');
      expect(mockAssetJobRepository.update).toHaveBeenCalledWith({
        ...job,
        status: JobStatus.PROCESSING
      });
    });
  });

  describe('completeJob', () => {
    it('should complete a job by setting status to COMPLETED', async () => {
      const job = {
        id: 'job123',
        jobType: 'render' as any,
        status: JobStatus.PENDING,
        workerId: 'worker123',
        createdAt: new Date()
      };
      
      mockAssetJobRepository.findById.mockResolvedValue(job);
      mockAssetJobRepository.update.mockResolvedValue({
        ...job,
        status: JobStatus.COMPLETED
      });
      
      const result = await assetJobService.completeJob('job123');
      
      expect(result.status).toEqual(JobStatus.COMPLETED);
      expect(mockAssetJobRepository.findById).toHaveBeenCalledWith('job123');
      expect(mockAssetJobRepository.update).toHaveBeenCalledWith({
        ...job,
        status: JobStatus.COMPLETED
      });
    });
  });

  describe('failJob', () => {
    it('should fail a job by setting status to FAILED', async () => {
      const job = {
        id: 'job123',
        jobType: 'render' as any,
        status: JobStatus.PENDING,
        workerId: 'worker123',
        createdAt: new Date()
      };
      
      mockAssetJobRepository.findById.mockResolvedValue(job);
      mockAssetJobRepository.update.mockResolvedValue({
        ...job,
        status: JobStatus.FAILED
      });
      
      const result = await assetJobService.failJob('job123');
      
      expect(result.status).toEqual(JobStatus.FAILED);
      expect(mockAssetJobRepository.findById).toHaveBeenCalledWith('job123');
      expect(mockAssetJobRepository.update).toHaveBeenCalledWith({
        ...job,
        status: JobStatus.FAILED
      });
    });
  });
});