export interface Job {
  id: string;
  title: string;
  company: {
    id: string;
    name: string;
    logo?: string;
    description?: string;
    website?: string;
  };
  location: string;
  description: string;
  requirements: string[];
  responsibilities?: string[];
  benefits?: string[];
  salary?: string;
  jobType: 'fulltime' | 'parttime' | 'remote' | 'contract' | 'freelance';
  experienceLevel: 'entry' | 'mid' | 'senior' | 'executive';
  postedDate: Date;
  applicationDeadline?: Date;
  applyLink?: string;
}

export interface Application {
  id: string;
  userId: string;
  jobId: string;
  jobTitle: string;
  company: string;
  status: 'submitted' | 'reviewed' | 'interview' | 'rejected' | 'accepted';
  appliedDate: Date;
  lastUpdated: Date;
}

export interface JobAlert {
  id: string;
  userId: string;
  name: string;
  keywords: string;
  location: string;
  jobType: 'fulltime' | 'parttime' | 'remote' | 'contract' | 'freelance';
  experienceLevel: 'entry' | 'mid' | 'senior' | 'executive';
  frequency: 'daily' | 'weekly';
  createdDate: Date;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  headline?: string; // Professional headline
  summary?: string; // Professional summary
  profilePicture?: string; // Profile picture URL
  location?: string; // User's location for local discovery
  resume?: string; // base64 encoded resume
  skills: string[];
  experience: string;
  education?: Education[];
  workHistory?: WorkHistory[];
  connections: string[]; // IDs of connected users
  isPublicProfile: boolean;
  isAvailableForHiring?: boolean;
  preferredJobTypes?: ('fulltime' | 'parttime' | 'remote' | 'contract' | 'freelance')[];
  preferredLocations?: string[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: Date;
  endDate?: Date;
  description?: string;
}

export interface WorkHistory {
  id: string;
  company: string;
  title: string;
  location: string;
  startDate: Date;
  endDate?: Date;
  description?: string;
  currentlyWorking: boolean;
}

export interface ConnectionRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'rejected';
  sentDate: Date;
  respondedDate?: Date;
}

export interface ProfessionalProfile {
  id: string;
  userId: string;
  resumeData: ResumeData;
  interviewPrepMaterials: InterviewPrep[];
  createdDate: Date;
  lastUpdated: Date;
}

export interface ResumeData {
  id: string;
  userId: string;
  personalInfo: PersonalInfo;
  workExperience: WorkHistory[];
  education: Education[];
  skills: string[];
  certifications?: Certification[];
  languages?: Language[];
  interests?: string[];
  projects?: Project[];
  summary?: string;
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  location?: string;
  headline?: string;
  summary?: string;
  website?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: Date;
  expirationDate?: Date;
  credentialId?: string;
  credentialUrl?: string;
}

export interface Language {
  name: string;
  proficiency: 'elementary' | 'limited' | 'professional' | 'native';
}

export interface Project {
  id: string;
  title: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  url?: string;
  technologies?: string[];
}

export interface InterviewPrep {
  id: string;
  title: string;
  category: 'technical' | 'behavioral' | 'situational';
  questions: InterviewQuestion[];
  resources: string[];
}

export interface InterviewQuestion {
  id: string;
  question: string;
  answer?: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface LocalDiscovery {
  id: string;
  userId: string;
  location: string; // Location for local job discovery
  radius: number; // Search radius in miles
  maxDistance: number; // Maximum distance for local people discovery
  lastActive: Date;
  isDiscoverable: boolean;
  preferredJobTypes: ('fulltime' | 'parttime' | 'remote' | 'contract' | 'freelance')[];
  skillsLookingFor: string[];
}