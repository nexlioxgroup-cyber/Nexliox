import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { JobSearchServiceImpl } from '../../application/services/JobSearchServiceImpl';
import { Job, Application, JobAlert, ConnectionRequest, ProfessionalProfile, LocalDiscovery, ResumeData, InterviewPrep } from '../../domain/models';

interface SearchJobsRequest {
  Body: {
    keywords?: string;
    location?: string;
    role?: string;
    jobType?: 'fulltime' | 'parttime' | 'remote' | 'contract' | 'freelance';
    experienceLevel?: 'entry' | 'mid' | 'senior' | 'executive';
    salaryMin?: number;
    salaryMax?: number;
  };
}

interface ApplyForJobRequest {
  Params: {
    jobId: string;
  };
  Body: {
    coverLetter?: string;
    resume?: string;
  };
}

interface CreateJobAlertRequest {
  Body: Omit<JobAlert, 'id' | 'createdDate'>;
}

export class JobSearchController {
  constructor(private jobSearchService: JobSearchServiceImpl) {}

  async registerRoutes(app: FastifyInstance) {
    // Get all jobs
    app.get('/jobs', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const jobs = await this.jobSearchService.searchJobs({});
        return { jobs };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Search jobs
    app.post('/jobs/search', async (request: FastifyRequest<SearchJobsRequest>, reply: FastifyReply) => {
      try {
        const jobs = await this.jobSearchService.searchJobs(request.body);
        return { jobs };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Get job by ID
    app.get('/jobs/:jobId', async (request: FastifyRequest<{ Params: { jobId: string } }>, reply: FastifyReply) => {
      try {
        const job = await this.jobSearchService.getJobById(request.params.jobId);
        if (!job) {
          reply.status(404).send({ error: 'Job not found' });
          return;
        }
        return job;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Apply for job
    app.post('/jobs/:jobId/apply', async (request: FastifyRequest<ApplyForJobRequest>, reply: FastifyReply) => {
      try {
        // In a real implementation, we would get the user ID from the authenticated user
        // For now, if we have an authorization header, treat as authenticated
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        // For now, if we don't have a valid user ID, return 401
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const application = await this.jobSearchService.applyForJob(
          userId,
          request.params.jobId,
          request.body.coverLetter,
          request.body.resume,
        );
        reply.status(201).send(application);
        return;
      } catch (error: any) {
        if (error.message === 'User not found' || error.message === 'Job not found') {
          reply.status(404).send({ error: error.message });
        } else {
          request.log.error(error);
          reply.status(500).send({ error: 'Internal Server Error' });
        }
        return;
      }
    });

    // Get user applications
    app.get('/applications', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        // In a real implementation, we would get the user ID from the authenticated user
        // For now, if we have an authorization header, treat as authenticated
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        // For now, if we don't have a valid user ID, return 401
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const applications = await this.jobSearchService.getApplicationsByUserId(userId);
        return { applications };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Create job alert
    app.post('/alerts', async (request: FastifyRequest<CreateJobAlertRequest>, reply: FastifyReply) => {
      try {
        // In a real implementation, we would get the user ID from the authenticated user
        // For now, if we have an authorization header, treat as authenticated
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        // For now, if we don't have a valid user ID, return 401
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const alert = await this.jobSearchService.createJobAlert(userId, request.body);
        reply.status(201).send(alert);
        return;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Get job alerts
    app.get('/alerts', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        // In a real implementation, we would get the user ID from the authenticated user
        // For now, if we have an authorization header, treat as authenticated
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        // For now, if we don't have a valid user ID, return 401
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const alerts = await this.jobSearchService.getJobAlertsByUserId(userId);
        return { alerts };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // ProLink (LinkedIn-style) job features (FR-PRO1)
    // Send connection request
    app.post('/connections/request', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const senderId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!senderId || senderId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const { receiverId } = request.body as { receiverId: string };
        
        const connectionRequest = await this.jobSearchService.sendConnectionRequest(
          senderId,
          receiverId
        );
        
        reply.status(201).send(connectionRequest);
        return;
      } catch (error: any) {
        if (error.message === 'Sender not found' || error.message === 'Receiver not found' || 
            error.message === 'Users are already connected' || error.message === 'Connection request already sent') {
          reply.status(400).send({ error: error.message });
        } else {
          request.log.error(error);
          reply.status(500).send({ error: 'Internal Server Error' });
        }
        return;
      }
    });

    // Respond to connection request
    app.post('/connections/request/:requestId/respond', async (request: FastifyRequest<{ Params: { requestId: string }; Body: { status: 'accepted' | 'rejected' } }>, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const { requestId } = request.params;
        const { status } = request.body;
        
        const updatedRequest = await this.jobSearchService.respondToConnectionRequest(
          requestId,
          userId,
          status
        );
        
        reply.status(200).send(updatedRequest);
        return;
      } catch (error: any) {
        if (error.message === 'Connection request not found' || 
            error.message === 'Unauthorized to respond to this request' || 
            error.message === 'Connection request already responded to') {
          reply.status(400).send({ error: error.message });
        } else {
          request.log.error(error);
          reply.status(500).send({ error: 'Internal Server Error' });
        }
        return;
      }
    });

    // Get pending connection requests
    app.get('/connections/requests/pending', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const requests = await this.jobSearchService.getPendingConnectionRequests(userId);
        return { requests };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Get connections
    app.get('/connections', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const connections = await this.jobSearchService.getConnections(userId);
        return { connections };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Job discovery and application features (FR-PRO2)
    // Discover jobs for user
    app.post('/jobs/discover', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const jobs = await this.jobSearchService.discoverJobsForUser(userId, request.body);
        return { jobs };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Resume builder and interview prep features (FR-PRO3)
    // Create professional profile
    app.post('/profiles/professional', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const profileData = request.body as Omit<ProfessionalProfile, 'id' | 'userId' | 'createdDate' | 'lastUpdated'>;
        
        const profile = await this.jobSearchService.createProfessionalProfile(userId, profileData);
        reply.status(201).send(profile);
        return;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Get professional profile
    app.get('/profiles/professional', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const profile = await this.jobSearchService.getProfessionalProfile(userId);
        if (!profile) {
          reply.status(404).send({ error: 'Professional profile not found' });
          return;
        }
        
        return profile;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Update professional profile
    app.put('/profiles/professional', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const profileData = request.body as Partial<ProfessionalProfile>;
        
        const profile = await this.jobSearchService.updateProfessionalProfile(userId, profileData);
        if (!profile) {
          reply.status(404).send({ error: 'Professional profile not found' });
          return;
        }
        
        return profile;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Create resume data
    app.post('/resume', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const resumeData = request.body as ResumeData;
        
        const resume = await this.jobSearchService.createResumeData(userId, resumeData);
        reply.status(201).send(resume);
        return;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Update resume data
    app.put('/resume', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const resumeData = request.body as Partial<ResumeData>;
        
        const resume = await this.jobSearchService.updateResumeData(userId, resumeData);
        if (!resume) {
          reply.status(404).send({ error: 'Resume data not found' });
          return;
        }
        
        return resume;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Create interview prep material
    app.post('/interview-prep', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const interviewPrep = request.body as InterviewPrep;
        
        const prep = await this.jobSearchService.createInterviewPrep(userId, interviewPrep);
        reply.status(201).send(prep);
        return;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Get interview prep materials
    app.get('/interview-prep', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const prepMaterials = await this.jobSearchService.getInterviewPrepMaterials(userId);
        return { prepMaterials };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Local People Discovery (for local jobs) (FR-HD2)
    // Create local discovery profile
    app.post('/local-discovery', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const localDiscovery = request.body as Omit<LocalDiscovery, 'id' | 'lastActive'>;
        
        const profile = await this.jobSearchService.createLocalDiscoveryProfile(userId, localDiscovery);
        reply.status(201).send(profile);
        return;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Get local discovery profile
    app.get('/local-discovery', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const profile = await this.jobSearchService.getLocalDiscoveryProfile(userId);
        if (!profile) {
          reply.status(404).send({ error: 'Local discovery profile not found' });
          return;
        }
        
        return profile;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Update local discovery profile
    app.put('/local-discovery', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const localDiscovery = request.body as Partial<LocalDiscovery>;
        
        const profile = await this.jobSearchService.updateLocalDiscoveryProfile(userId, localDiscovery);
        if (!profile) {
          reply.status(404).send({ error: 'Local discovery profile not found' });
          return;
        }
        
        return profile;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Find nearby users
    app.get('/local-discovery/nearby', async (request: FastifyRequest<{ Querystring: { maxDistance?: string } }>, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const maxDistance = request.query.maxDistance ? parseInt(request.query.maxDistance) : 10;
        
        const users = await this.jobSearchService.findNearbyUsers(userId, maxDistance);
        return { users };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Search local users
    app.post('/local-discovery/search', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const criteria = request.body;
        
        const users = await this.jobSearchService.searchLocalUsers(criteria);
        return { users };
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });

    // Delete local discovery profile
    app.delete('/local-discovery', async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = request.headers.authorization ? 'user-1' : 'user-id-from-auth'; // Placeholder
        
        if (!userId || userId === 'user-id-from-auth') {
          reply.status(401).send({ error: 'Unauthorized' });
          return;
        }
        
        const success = await this.jobSearchService.deleteLocalDiscoveryProfile(userId);
        if (!success) {
          reply.status(404).send({ error: 'Local discovery profile not found' });
          return;
        }
        
        reply.status(204).send();
        return;
      } catch (error) {
        request.log.error(error);
        reply.status(500).send({ error: 'Internal Server Error' });
        return;
      }
    });
  }
}