import { 
  Job, 
  Application, 
  JobAlert, 
  User, 
  ConnectionRequest, 
  ProfessionalProfile, 
  LocalDiscovery, 
  ResumeData,
  InterviewPrep
} from '../../domain/models';
import { 
  JobRepository, 
  UserRepository, 
  ApplicationRepository, 
  AlertRepository, 
  ConnectionRequestRepository, 
  ProfessionalProfileRepository, 
  LocalDiscoveryRepository 
} from '../../domain/interfaces';

export class JobSearchServiceImpl {
  constructor(
    private jobRepository: JobRepository,
    private userRepository: UserRepository,
    private applicationRepository: ApplicationRepository,
    private alertRepository: AlertRepository,
    private connectionRequestRepository: ConnectionRequestRepository,
    private professionalProfileRepository: ProfessionalProfileRepository,
    private localDiscoveryRepository: LocalDiscoveryRepository,
  ) {}

  async searchJobs(criteria: any): Promise<Job[]> {
    return this.jobRepository.searchJobs(criteria);
  }

  async getJobById(id: string): Promise<Job | null> {
    return this.jobRepository.getJobById(id);
  }

  async applyForJob(
    userId: string,
    jobId: string,
    coverLetter?: string,
    resume?: string,
  ): Promise<Application> {
    // Get user and job details
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const job = await this.jobRepository.getJobById(jobId);
    if (!job) {
      throw new Error('Job not found');
    }

    // Use user's saved resume if no resume is provided
    const resumeToUse = resume || user.resume;

    // Create application
    const application = await this.applicationRepository.createApplication({
      userId,
      jobId,
      jobTitle: job.title,
      company: job.company.name,
      status: 'submitted',
    });

    // In a real implementation, we would send the resume to the employer here
    // This might involve calling an external API or storing the application in a queue

    return application;
  }

  async getApplicationsByUserId(
    userId: string,
    filters?: { status?: string },
  ): Promise<Application[]> {
    return this.applicationRepository.getApplicationsByUserId(userId, filters);
  }

  async createJobAlert(
    userId: string,
    alertData: Omit<JobAlert, 'id' | 'createdDate'>,
  ): Promise<JobAlert> {
    // Validate that the user exists
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    return this.alertRepository.createAlert({ ...alertData, userId });
  }

  async getJobAlertsByUserId(userId: string): Promise<JobAlert[]> {
    return this.alertRepository.getAlertsByUserId(userId);
  }

  // ProLink (LinkedIn-style) job features (FR-PRO1)
  async sendConnectionRequest(
    senderId: string,
    receiverId: string
  ): Promise<ConnectionRequest> {
    // Verify both users exist
    const sender = await this.userRepository.getUserById(senderId);
    if (!sender) {
      throw new Error('Sender not found');
    }
    
    const receiver = await this.userRepository.getUserById(receiverId);
    if (!receiver) {
      throw new Error('Receiver not found');
    }
    
    // Check if they're already connected
    if (sender.connections.includes(receiverId)) {
      throw new Error('Users are already connected');
    }
    
    // Check if there's already a pending request
    const existingRequests = await this.connectionRequestRepository.getPendingRequestsByUserId(receiverId);
    const existingRequest = existingRequests.find(req => req.senderId === senderId);
    if (existingRequest) {
      throw new Error('Connection request already sent');
    }
    
    // Create connection request
    return this.connectionRequestRepository.createConnectionRequest({
      senderId,
      receiverId,
      status: 'pending',
    });
  }

  async respondToConnectionRequest(
    requestId: string,
    userId: string,
    status: 'accepted' | 'rejected'
  ): Promise<ConnectionRequest> {
    const request = await this.connectionRequestRepository.getConnectionRequestById(requestId);
    if (!request) {
      throw new Error('Connection request not found');
    }
    
    // Verify that the user is the receiver of the request
    if (request.receiverId !== userId) {
      throw new Error('Unauthorized to respond to this request');
    }
    
    if (request.status !== 'pending') {
      throw new Error('Connection request already responded to');
    }
    
    const updatedRequest = await this.connectionRequestRepository.updateConnectionRequestStatus(
      requestId,
      status,
      new Date()
    );
    
    if (!updatedRequest) {
      throw new Error('Failed to update connection request');
    }
    
    // If accepted, add both users to each other's connections
    if (status === 'accepted') {
      const sender = await this.userRepository.getUserById(request.senderId);
      const receiver = await this.userRepository.getUserById(request.receiverId);
      
      if (sender && receiver) {
        // Update sender's connections
        sender.connections.push(request.receiverId);
        await this.userRepository.updateUser(request.senderId, {
          connections: sender.connections
        });
        
        // Update receiver's connections
        receiver.connections.push(request.senderId);
        await this.userRepository.updateUser(request.receiverId, {
          connections: receiver.connections
        });
      }
    }
    
    return updatedRequest;
  }

  async getPendingConnectionRequests(userId: string): Promise<ConnectionRequest[]> {
    return this.connectionRequestRepository.getPendingRequestsByUserId(userId);
  }

  async getConnections(userId: string): Promise<User[]> {
    return this.connectionRequestRepository.getConnectionsByUserId(userId);
  }

  // Job discovery and application features (FR-PRO2)
  async discoverJobsForUser(userId: string, criteria?: any): Promise<Job[]> {
    // First get the user to understand their preferences
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    // Build discovery criteria based on user preferences
    const discoveryCriteria = {
      ...criteria,
      location: criteria?.location || user.preferredLocations?.[0],
      jobType: criteria?.jobType || user.preferredJobTypes?.[0],
    };
    
    // Search for jobs based on criteria
    return this.jobRepository.searchJobs(discoveryCriteria);
  }

  // Resume builder and interview prep features (FR-PRO3)
  async createProfessionalProfile(
    userId: string,
    profileData: Omit<ProfessionalProfile, 'id' | 'userId' | 'createdDate' | 'lastUpdated'>
  ): Promise<ProfessionalProfile> {
    // Verify user exists
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    // Create the professional profile
    return this.professionalProfileRepository.createProfessionalProfile({
      ...profileData,
      userId,
    });
  }

  async getProfessionalProfile(userId: string): Promise<ProfessionalProfile | null> {
    return this.professionalProfileRepository.getProfessionalProfileByUserId(userId);
  }

  async updateProfessionalProfile(
    userId: string,
    profileData: Partial<ProfessionalProfile>
  ): Promise<ProfessionalProfile | null> {
    // Update the profile and set lastUpdated
    return this.professionalProfileRepository.updateProfessionalProfile(userId, {
      ...profileData,
      lastUpdated: new Date(),
    });
  }

  async createResumeData(userId: string, resumeData: ResumeData): Promise<ResumeData> {
    // Verify user exists
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    return this.professionalProfileRepository.createResumeData(resumeData);
  }

  async updateResumeData(userId: string, resumeData: Partial<ResumeData>): Promise<ResumeData | null> {
    return this.professionalProfileRepository.updateResumeData(userId, resumeData);
  }

  async createInterviewPrep(userId: string, interviewPrep: InterviewPrep): Promise<InterviewPrep> {
    // Verify user exists
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    return this.professionalProfileRepository.createInterviewPrep(userId, interviewPrep);
  }

  async getInterviewPrepMaterials(userId: string): Promise<InterviewPrep[]> {
    return this.professionalProfileRepository.getInterviewPrepByUserId(userId);
  }

  // Local People Discovery (for local jobs) (FR-HD2)
  async createLocalDiscoveryProfile(
    userId: string,
    localDiscovery: Omit<LocalDiscovery, 'id' | 'lastActive'>
  ): Promise<LocalDiscovery> {
    // Verify user exists
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    return this.localDiscoveryRepository.createLocalDiscoveryProfile(localDiscovery);
  }

  async getLocalDiscoveryProfile(userId: string): Promise<LocalDiscovery | null> {
    return this.localDiscoveryRepository.getLocalDiscoveryProfileByUserId(userId);
  }

  async updateLocalDiscoveryProfile(
    userId: string,
    localDiscovery: Partial<LocalDiscovery>
  ): Promise<LocalDiscovery | null> {
    return this.localDiscoveryRepository.updateLocalDiscoveryProfile(userId, {
      ...localDiscovery,
      lastActive: new Date(),
    });
  }

  async findNearbyUsers(
    userId: string, 
    maxDistance: number
  ): Promise<User[]> {
    // Get the requesting user's profile to access their location
    const user = await this.userRepository.getUserById(userId);
    if (!user || !user.location) {
      throw new Error('User not found or location not set');
    }
    
    // Get the user's local discovery profile
    const localDiscovery = await this.localDiscoveryRepository.getLocalDiscoveryProfileByUserId(userId);
    if (!localDiscovery) {
      throw new Error('Local discovery profile not found');
    }
    
    // Use the maxDistance parameter or default to the user's setting
    const searchDistance = maxDistance || localDiscovery.maxDistance || 10; // Default to 10 miles
    
    return this.localDiscoveryRepository.findNearbyUsers(userId, searchDistance);
  }

  async searchLocalUsers(criteria: any): Promise<User[]> {
    return this.localDiscoveryRepository.searchLocalUsers(criteria);
  }

  async deleteLocalDiscoveryProfile(userId: string): Promise<boolean> {
    return this.localDiscoveryRepository.deleteLocalDiscoveryProfile(userId);
  }
}