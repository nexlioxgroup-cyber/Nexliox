import { JobSearchServiceImpl } from '../../src/application/services/JobSearchServiceImpl';

describe('JobSearchServiceImpl', () => {
  let jobSearchService: JobSearchServiceImpl;

  beforeEach(() => {
    // Mock repositories
    const mockJobRepository: any = {
      searchJobs: jest.fn(),
      getJobById: jest.fn(),
    };
    
    const mockUserRepository: any = {
      getUserById: jest.fn(),
    };
    
    const mockApplicationRepository: any = {
      createApplication: jest.fn(),
      getApplicationsByUserId: jest.fn(),
    };
    
    const mockAlertRepository: any = {
      createAlert: jest.fn(),
      getAlertsByUserId: jest.fn(),
    };

    jobSearchService = new JobSearchServiceImpl(
      mockJobRepository,
      mockUserRepository,
      mockApplicationRepository,
      mockAlertRepository,
    );
  });

  describe('searchJobs', () => {
    it('should call jobRepository.searchJobs with provided criteria', async () => {
      const criteria = { keywords: 'developer' };
      await jobSearchService.searchJobs(criteria);
      
      expect((jobSearchService as any).jobRepository.searchJobs).toHaveBeenCalledWith(criteria);
    });
  });
  
  describe('applyForJob', () => {
    it('should create an application with the correct userId', async () => {
      // Mock user repository to return a user
      (jobSearchService as any).userRepository.getUserById.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        resume: 'base64-resume',
        skills: ['JavaScript'],
        experience: '5 years'
      });
      
      // Mock job repository to return a job
      (jobSearchService as any).jobRepository.getJobById.mockResolvedValue({
        id: 'job-1',
        title: 'Software Engineer',
        company: {
          id: 'company-1',
          name: 'Tech Corp'
        }
      } as any);
      
      // Mock application repository to return a created application
      (jobSearchService as any).applicationRepository.createApplication.mockResolvedValue({
        id: 'app-1',
        userId: 'user-1',
        jobId: 'job-1',
        jobTitle: 'Software Engineer',
        company: 'Tech Corp',
        status: 'submitted',
        appliedDate: new Date(),
        lastUpdated: new Date()
      });
      
      const application = await jobSearchService.applyForJob('user-1', 'job-1', 'cover letter');
      
      expect(application.userId).toBe('user-1');
      expect(application.jobId).toBe('job-1');
      expect((jobSearchService as any).applicationRepository.createApplication)
        .toHaveBeenCalledWith({
          userId: 'user-1',
          jobId: 'job-1',
          jobTitle: 'Software Engineer',
          company: 'Tech Corp',
          status: 'submitted'
        });
    });
    
    it('should throw an error if user is not found', async () => {
      // Mock user repository to return null
      (jobSearchService as any).userRepository.getUserById.mockResolvedValue(null);
      
      await expect(jobSearchService.applyForJob('user-1', 'job-1'))
        .rejects.toThrow('User not found');
    });
    
    it('should throw an error if job is not found', async () => {
      // Mock user repository to return a user
      (jobSearchService as any).userRepository.getUserById.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User'
      });
      
      // Mock job repository to return null
      (jobSearchService as any).jobRepository.getJobById.mockResolvedValue(null);
      
      await expect(jobSearchService.applyForJob('user-1', 'job-1'))
        .rejects.toThrow('Job not found');
    });
  });
  
  describe('createJobAlert', () => {
    it('should create a job alert with the correct userId', async () => {
      // Mock user repository to return a user
      (jobSearchService as any).userRepository.getUserById.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User'
      });
      
      // Mock alert repository to return a created alert
      (jobSearchService as any).alertRepository.createAlert.mockResolvedValue({
        id: 'alert-1',
        userId: 'user-1',
        name: 'Test Alert',
        keywords: 'developer',
        location: 'Remote',
        jobType: 'remote',
        experienceLevel: 'mid',
        frequency: 'daily',
        createdDate: new Date()
      });
      
      const alertData: any = {
        name: 'Test Alert',
        keywords: 'developer',
        location: 'Remote',
        jobType: 'remote' as const,
        experienceLevel: 'mid' as const,
        frequency: 'daily' as const
      };
      
      const alert = await jobSearchService.createJobAlert('user-1', alertData);
      
      expect(alert.userId).toBe('user-1');
      expect((jobSearchService as any).alertRepository.createAlert)
        .toHaveBeenCalledWith({
          ...alertData,
          userId: 'user-1'
        });
    });
    
    it('should throw an error if user is not found when creating job alert', async () => {
      // Mock user repository to return null
      (jobSearchService as any).userRepository.getUserById.mockResolvedValue(null);
      
      const alertData: any = {
        name: 'Test Alert',
        keywords: 'developer',
        location: 'Remote',
        jobType: 'remote' as const,
        experienceLevel: 'mid' as const,
        frequency: 'daily' as const
      };
      
      await expect(jobSearchService.createJobAlert('user-1', alertData))
        .rejects.toThrow('User not found');
    });
  });
});