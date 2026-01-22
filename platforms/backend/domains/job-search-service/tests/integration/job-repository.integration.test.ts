import { JobRepositoryImpl } from '../../src/infrastructure/repositories';
import { DatabaseConnection } from '../../src/infrastructure/database/DatabaseConnection';

describe('Job Repository Integration Tests', () => {
  let jobRepository: JobRepositoryImpl;
  let dbConnection: DatabaseConnection;

  beforeAll(async () => {
    // Initialize database connection
    dbConnection = await DatabaseConnection.getInstance();
    
    // Initialize repository
    jobRepository = new JobRepositoryImpl();
  });

  afterAll(async () => {
    // Clean up database connection
    await dbConnection.close();
  });

  describe('findJobs', () => {
    it('should return jobs from the database', async () => {
      const jobs = await jobRepository.searchJobs({});
      expect(Array.isArray(jobs)).toBe(true);
    });

    it('should filter jobs by keyword', async () => {
      const keyword = 'developer';
      const jobs = await jobRepository.searchJobs({ keywords: keyword });
      
      // All returned jobs should contain the keyword in title or description
      jobs.forEach(job => {
        const titleMatch = job.title.toLowerCase().includes(keyword.toLowerCase());
        const descriptionMatch = job.description.toLowerCase().includes(keyword.toLowerCase());
        expect(titleMatch || descriptionMatch).toBe(true);
      });
    });
  });

  describe('findJobById', () => {
    it('should return a job by ID', async () => {
      // Assuming there's at least one job in the database
      const jobId = '1';
      const job = await jobRepository.getJobById(jobId);
      
      expect(job).toBeDefined();
      expect(job!.id).toBe(jobId);
    });

    it('should return null for non-existent job ID', async () => {
      const jobId = 'non-existent-id'; // Non-existent ID
      const job = await jobRepository.getJobById(jobId);
      
      expect(job).toBeNull();
    });
  });

  describe('createJob', () => {
    it('should create a new job', async () => {
      const jobData = {
        title: 'Test Job',
        description: 'Test job description',
        company: {
          id: 'test-company-id',
          name: 'Test Company'
        },
        location: 'Test Location',
        requirements: ['JavaScript', 'TypeScript'],
        salary: '$100,000',
        jobType: 'fulltime' as const,
        experienceLevel: 'mid' as const,
        postedDate: new Date()
      };

      const createdJob = await jobRepository.createJob(jobData);
      
      expect(createdJob).toBeDefined();
      expect(createdJob.title).toBe(jobData.title);
      expect(createdJob.id).toBeDefined();
    });
  });
});