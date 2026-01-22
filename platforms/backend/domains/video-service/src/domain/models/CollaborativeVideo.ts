import { Video } from './Video';

export interface CollaborativeVideo extends Video {
  // Collaborative video fields
  collaborators: Array<{
    userId: string;
    role: 'creator' | 'contributor' | 'editor';
    contribution: string;
    credited: boolean;
  }>;
  
  // Collaboration settings
  allowCollaboration: boolean;
  collaborationRequests: Array<{
    userId: string;
    status: 'pending' | 'accepted' | 'rejected';
    requestedAt: Date;
    respondedAt?: Date;
  }>;
}