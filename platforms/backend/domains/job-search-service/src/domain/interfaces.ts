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
} from '../domain/models';

export interface JobRepository {
  searchJobs(criteria: any): Promise<Job[]>;
  getJobById(id: string): Promise<Job | null>;
  createJob(job: Omit<Job, 'id' | 'postedDate'>): Promise<Job>;
  updateJob(id: string, job: Partial<Job>): Promise<Job | null>;
  deleteJob(id: string): Promise<boolean>;
}

export interface UserRepository {
  getUserById(id: string): Promise<User | null>;
  updateUser(id: string, user: Partial<User>): Promise<User | null>;
}

export interface ApplicationRepository {
  createApplication(application: Omit<Application, 'id' | 'appliedDate' | 'lastUpdated'> & { userId: string }): Promise<Application>;
  getApplicationsByUserId(userId: string, filters?: { status?: string }): Promise<Application[]>;
  getApplicationById(id: string): Promise<Application | null>;
  updateApplicationStatus(id: string, status: Application['status']): Promise<Application | null>;
}

export interface AlertRepository {
  createAlert(alert: Omit<JobAlert, 'id' | 'createdDate'> & { userId: string }): Promise<JobAlert>;
  getAlertsByUserId(userId: string): Promise<JobAlert[]>;
  getAlertById(id: string): Promise<JobAlert | null>;
  updateAlert(id: string, alert: Partial<JobAlert>): Promise<JobAlert | null>;
  deleteAlert(id: string): Promise<boolean>;
}

export interface ConnectionRequestRepository {
  createConnectionRequest(request: Omit<ConnectionRequest, 'id' | 'sentDate'>): Promise<ConnectionRequest>;
  getConnectionRequestById(id: string): Promise<ConnectionRequest | null>;
  getPendingRequestsByUserId(userId: string): Promise<ConnectionRequest[]>;
  getConnectionsByUserId(userId: string): Promise<User[]>;
  updateConnectionRequestStatus(
    id: string, 
    status: ConnectionRequest['status'], 
    respondedDate?: Date
  ): Promise<ConnectionRequest | null>;
  deleteConnectionRequest(id: string): Promise<boolean>;
}

export interface ProfessionalProfileRepository {
  getProfessionalProfileByUserId(userId: string): Promise<ProfessionalProfile | null>;
  createProfessionalProfile(profile: Omit<ProfessionalProfile, 'id' | 'createdDate' | 'lastUpdated'>): Promise<ProfessionalProfile>;
  updateProfessionalProfile(userId: string, profile: Partial<ProfessionalProfile>): Promise<ProfessionalProfile | null>;
  createResumeData(resumeData: Omit<ResumeData, 'id'>): Promise<ResumeData>;
  updateResumeData(userId: string, resumeData: Partial<ResumeData>): Promise<ResumeData | null>;
  createInterviewPrep(userId: string, interviewPrep: InterviewPrep): Promise<InterviewPrep>;
  getInterviewPrepByUserId(userId: string): Promise<InterviewPrep[]>;
}

export interface LocalDiscoveryRepository {
  createLocalDiscoveryProfile(localDiscovery: Omit<LocalDiscovery, 'id' | 'lastActive'>): Promise<LocalDiscovery>;
  getLocalDiscoveryProfileByUserId(userId: string): Promise<LocalDiscovery | null>;
  updateLocalDiscoveryProfile(userId: string, localDiscovery: Partial<LocalDiscovery>): Promise<LocalDiscovery | null>;
  findNearbyUsers(userId: string, maxDistance: number): Promise<User[]>;
  searchLocalUsers(criteria: any): Promise<User[]>;
  deleteLocalDiscoveryProfile(userId: string): Promise<boolean>;
}