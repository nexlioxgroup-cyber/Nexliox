export interface SkillSwapSession {
  id: string;
  videoId: string;
  hostUserId: string;
  skillName: string;
  participants: string[];
  maxParticipants: number;
  duration: number; // in milliseconds
  createdAt: Date;
  expiresAt: Date;
  isStarted: boolean;
  isCompleted: boolean;
  feedback: Array<{
    fromUserId: string;
    toUserId: string;
    rating: number;
    comment: string;
  }>;
}