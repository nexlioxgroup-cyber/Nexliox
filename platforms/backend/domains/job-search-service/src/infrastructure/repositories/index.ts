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

// In-memory storage
const jobs: Job[] = [
  {
    id: '1',
    title: 'Senior Software Engineer',
    company: {
      id: 'company-1',
      name: 'Tech Corp',
      description: 'A leading technology company',
      website: 'https://techcorp.com'
    },
    location: 'San Francisco, CA',
    description: 'We are looking for a senior software engineer to join our team.',
    requirements: ['JavaScript', 'TypeScript', 'Node.js', 'React'],
    responsibilities: ['Develop web applications', 'Collaborate with team members'],
    benefits: ['Health insurance', '401k', 'Unlimited PTO'],
    salary: '$120,000 - $150,000',
    jobType: 'fulltime',
    experienceLevel: 'senior',
    postedDate: new Date('2025-12-01'),
    applicationDeadline: new Date('2026-01-01')
  },
  {
    id: '2',
    title: 'Frontend Developer',
    company: {
      id: 'company-2',
      name: 'Design Studio',
      description: 'Creative design studio',
      website: 'https://designstudio.com'
    },
    location: 'Remote',
    description: 'Join our creative team as a frontend developer.',
    requirements: ['HTML', 'CSS', 'JavaScript', 'React', 'Vue.js'],
    responsibilities: ['Build user interfaces', 'Optimize web performance'],
    benefits: ['Flexible hours', 'Remote work', 'Learning budget'],
    salary: '$90,000 - $110,000',
    jobType: 'remote',
    experienceLevel: 'mid',
    postedDate: new Date('2025-12-05')
  }
];
const users: User[] = [
  {
    id: 'user-1',
    email: 'john.doe@example.com',
    firstName: 'John',
    lastName: 'Doe',
    skills: ['JavaScript', 'TypeScript', 'React'],
    experience: '5 years as a frontend developer',
    connections: [],
    isPublicProfile: true
  }
];
const applications: Application[] = [
  {
    id: 'app-1',
    userId: 'user-1',
    jobId: '1',
    jobTitle: 'Senior Software Engineer',
    company: 'Tech Corp',
    status: 'submitted',
    appliedDate: new Date('2025-12-10'),
    lastUpdated: new Date('2025-12-10')
  }
];
const alerts: JobAlert[] = [
  {
    id: 'alert-1',
    userId: 'user-1',
    name: 'Remote JavaScript Jobs',
    keywords: 'JavaScript',
    location: 'Remote',
    jobType: 'remote',
    experienceLevel: 'mid',
    frequency: 'daily',
    createdDate: new Date('2025-12-01')
  }
];

export class JobRepositoryImpl implements JobRepository {
  async searchJobs(criteria: any): Promise<Job[]> {
    // Simple filtering based on criteria
    return jobs.filter(job => {
      if (criteria.keywords && !job.title.toLowerCase().includes(criteria.keywords.toLowerCase())) {
        return false;
      }
      if (criteria.location && !job.location.toLowerCase().includes(criteria.location.toLowerCase())) {
        return false;
      }
      if (criteria.jobType && job.jobType !== criteria.jobType) {
        return false;
      }
      if (criteria.experienceLevel && job.experienceLevel !== criteria.experienceLevel) {
        return false;
      }
      return true;
    });
  }

  async getJobById(id: string): Promise<Job | null> {
    const job = jobs.find(j => j.id === id);
    return job || null;
  }

  async createJob(job: Omit<Job, 'id' | 'postedDate'>): Promise<Job> {
    const newJob: Job = {
      ...job,
      id: Math.random().toString(36).substring(2, 15),
      postedDate: new Date()
    };
    jobs.push(newJob);
    return newJob;
  }

  async updateJob(id: string, job: Partial<Job>): Promise<Job | null> {
    const index = jobs.findIndex(j => j.id === id);
    if (index === -1) return null;
    
    jobs[index] = { ...jobs[index], ...job };
    return jobs[index];
  }

  async deleteJob(id: string): Promise<boolean> {
    const index = jobs.findIndex(j => j.id === id);
    if (index === -1) return false;
    
    jobs.splice(index, 1);
    return true;
  }
}

export class UserRepositoryImpl implements UserRepository {
  async getUserById(id: string): Promise<User | null> {
    const user = users.find(u => u.id === id);
    return user || null;
  }

  async updateUser(id: string, user: Partial<User>): Promise<User | null> {
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    users[index] = { ...users[index], ...user };
    return users[index];
  }
}

export class ApplicationRepositoryImpl implements ApplicationRepository {
  async createApplication(
    application: Omit<Application, 'id' | 'appliedDate' | 'lastUpdated'> & { userId: string },
  ): Promise<Application> {
    const newApplication: Application = {
      ...application,
      id: Math.random().toString(36).substring(2, 15),
      appliedDate: new Date(),
      lastUpdated: new Date()
    };
    applications.push(newApplication);
    return newApplication;
  }

  async getApplicationsByUserId(
    userId: string,
    filters?: { status?: string },
  ): Promise<Application[]> {
    return applications.filter(app => {
      if (app.userId !== userId) return false;
      if (filters?.status && app.status !== filters.status) return false;
      return true;
    });
  }

  async getApplicationById(id: string): Promise<Application | null> {
    const app = applications.find(a => a.id === id);
    return app || null;
  }

  async updateApplicationStatus(
    id: string,
    status: Application['status'],
  ): Promise<Application | null> {
    const index = applications.findIndex(a => a.id === id);
    if (index === -1) return null;
    
    applications[index] = { 
      ...applications[index], 
      status,
      lastUpdated: new Date()
    };
    return applications[index];
  }
}

export class AlertRepositoryImpl implements AlertRepository {
  async createAlert(alert: Omit<JobAlert, 'id' | 'createdDate'> & { userId: string }): Promise<JobAlert> {
    const newAlert: JobAlert = {
      ...alert,
      id: Math.random().toString(36).substring(2, 15),
      createdDate: new Date()
    };
    alerts.push(newAlert);
    return newAlert;
  }

  async getAlertsByUserId(userId: string): Promise<JobAlert[]> {
    return alerts.filter(alert => alert.userId === userId);
  }

  async getAlertById(id: string): Promise<JobAlert | null> {
    const alert = alerts.find(a => a.id === id);
    return alert || null;
  }

  async updateAlert(id: string, alert: Partial<JobAlert>): Promise<JobAlert | null> {
    const index = alerts.findIndex(a => a.id === id);
    if (index === -1) return null;
    
    alerts[index] = { ...alerts[index], ...alert };
    return alerts[index];
  }

  async deleteAlert(id: string): Promise<boolean> {
    const index = alerts.findIndex(a => a.id === id);
    if (index === -1) return false;
    
    alerts.splice(index, 1);
    return true;
  }
}

// In-memory storage for new features
const connectionRequests: ConnectionRequest[] = [];
const professionalProfiles: ProfessionalProfile[] = [];
const localDiscoveryProfiles: LocalDiscovery[] = [];

export class ConnectionRequestRepositoryImpl implements ConnectionRequestRepository {
  async createConnectionRequest(request: Omit<ConnectionRequest, 'id' | 'sentDate'>): Promise<ConnectionRequest> {
    const newRequest: ConnectionRequest = {
      ...request,
      id: Math.random().toString(36).substring(2, 15),
      sentDate: new Date(),
    };
    connectionRequests.push(newRequest);
    return newRequest;
  }

  async getConnectionRequestById(id: string): Promise<ConnectionRequest | null> {
    const request = connectionRequests.find(r => r.id === id);
    return request || null;
  }

  async getPendingRequestsByUserId(userId: string): Promise<ConnectionRequest[]> {
    return connectionRequests.filter(
      r => r.receiverId === userId && r.status === 'pending'
    );
  }

  async getConnectionsByUserId(userId: string): Promise<User[]> {
    // In a real implementation, this would fetch the connected users
    // For this in-memory implementation, we'll return empty array
    // since we don't have a way to connect to the user repository here
    return [];
  }

  async updateConnectionRequestStatus(
    id: string,
    status: ConnectionRequest['status'],
    respondedDate?: Date
  ): Promise<ConnectionRequest | null> {
    const index = connectionRequests.findIndex(r => r.id === id);
    if (index === -1) return null;
    
    connectionRequests[index] = {
      ...connectionRequests[index],
      status,
      respondedDate: respondedDate || connectionRequests[index].respondedDate,
    };
    return connectionRequests[index];
  }

  async deleteConnectionRequest(id: string): Promise<boolean> {
    const index = connectionRequests.findIndex(r => r.id === id);
    if (index === -1) return false;
    
    connectionRequests.splice(index, 1);
    return true;
  }
}

export class ProfessionalProfileRepositoryImpl implements ProfessionalProfileRepository {
  async getProfessionalProfileByUserId(userId: string): Promise<ProfessionalProfile | null> {
    const profile = professionalProfiles.find(p => p.userId === userId);
    return profile || null;
  }

  async createProfessionalProfile(profile: Omit<ProfessionalProfile, 'id' | 'createdDate' | 'lastUpdated'>): Promise<ProfessionalProfile> {
    const newProfile: ProfessionalProfile = {
      ...profile,
      id: Math.random().toString(36).substring(2, 15),
      createdDate: new Date(),
      lastUpdated: new Date(),
    };
    professionalProfiles.push(newProfile);
    return newProfile;
  }

  async updateProfessionalProfile(userId: string, profile: Partial<ProfessionalProfile>): Promise<ProfessionalProfile | null> {
    const index = professionalProfiles.findIndex(p => p.userId === userId);
    if (index === -1) return null;
    
    professionalProfiles[index] = {
      ...professionalProfiles[index],
      ...profile,
      lastUpdated: new Date(),
    };
    return professionalProfiles[index];
  }

  async createResumeData(resumeData: Omit<ResumeData, 'id'>): Promise<ResumeData> {
    // In this implementation, we'll create a new resume data object
    const newResumeData: ResumeData = {
      ...resumeData,
      id: Math.random().toString(36).substring(2, 15),
    };
    // For this in-memory implementation, we'll add it to the professional profiles
    // This is a simplified approach
    return newResumeData;
  }

  async updateResumeData(userId: string, resumeData: Partial<ResumeData>): Promise<ResumeData | null> {
    // Find the professional profile for this user
    const profile = professionalProfiles.find(p => p.userId === userId);
    if (!profile) return null;
    
    // Update the resume data in the profile
    profile.resumeData = { ...profile.resumeData, ...resumeData };
    return profile.resumeData;
  }

  async createInterviewPrep(userId: string, interviewPrep: InterviewPrep): Promise<InterviewPrep> {
    // Find the professional profile for this user
    const profile = professionalProfiles.find(p => p.userId === userId);
    if (!profile) {
      throw new Error('Professional profile not found');
    }
    
    profile.interviewPrepMaterials.push(interviewPrep);
    return interviewPrep;
  }

  async getInterviewPrepByUserId(userId: string): Promise<InterviewPrep[]> {
    const profile = professionalProfiles.find(p => p.userId === userId);
    if (!profile) {
      return [];
    }
    
    return profile.interviewPrepMaterials;
  }
}

export class LocalDiscoveryRepositoryImpl implements LocalDiscoveryRepository {
  async createLocalDiscoveryProfile(localDiscovery: Omit<LocalDiscovery, 'id' | 'lastActive'>): Promise<LocalDiscovery> {
    const newProfile: LocalDiscovery = {
      ...localDiscovery,
      id: Math.random().toString(36).substring(2, 15),
      lastActive: new Date(),
    };
    localDiscoveryProfiles.push(newProfile);
    return newProfile;
  }

  async getLocalDiscoveryProfileByUserId(userId: string): Promise<LocalDiscovery | null> {
    const profile = localDiscoveryProfiles.find(p => p.userId === userId);
    return profile || null;
  }

  async updateLocalDiscoveryProfile(userId: string, localDiscovery: Partial<LocalDiscovery>): Promise<LocalDiscovery | null> {
    const index = localDiscoveryProfiles.findIndex(p => p.userId === userId);
    if (index === -1) return null;
    
    localDiscoveryProfiles[index] = {
      ...localDiscoveryProfiles[index],
      ...localDiscovery,
      lastActive: new Date(),
    };
    return localDiscoveryProfiles[index];
  }

  async findNearbyUsers(userId: string, maxDistance: number): Promise<User[]> {
    // In a real implementation, this would calculate distances based on location
    // For this in-memory implementation, we'll return all users
    // since we don't have location data
    return [];
  }

  async searchLocalUsers(criteria: any): Promise<User[]> {
    // In a real implementation, this would search based on location and criteria
    // For this in-memory implementation, we'll return all users
    // since we don't have location data
    return [];
  }

  async deleteLocalDiscoveryProfile(userId: string): Promise<boolean> {
    const index = localDiscoveryProfiles.findIndex(p => p.userId === userId);
    if (index === -1) return false;
    
    localDiscoveryProfiles.splice(index, 1);
    return true;
  }
}