export interface Community {
  id: string;
  name: string;
  description: string;
  type: "public" | "private" | "premium";
  joinFee: number;
  currency: string;
  status: "active" | "inactive" | "archived";
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface CommunityMember {
  id: string;
  communityId: string;
  userId: string;
  role: "member" | "moderator" | "admin";
  joinedAt: Date;
  leftAt?: Date;
  expiresAt?: Date;
}

export interface CommunityTransaction {
  id: string;
  communityId: string;
  userId: string;
  amount: number;
  platformCut: number;
  status: "pending" | "completed" | "failed" | "refunded";
  createdAt: Date;
  updatedAt: Date;
}

export interface LiveSession {
  id: string;
  communityId: string;
  state: "scheduled" | "started" | "ended" | "archived";
  recordingRef?: string;
  startedAt?: Date;
  endedAt?: Date;
  durationSeconds?: number; // Duration in seconds
  autoRefunded?: boolean; // Whether the session was auto-refunded
  meta?: Record<string, any>; // Additional metadata for room types
  createdAt: Date;
  updatedAt: Date;
}

export interface LiveChat {
  id: string;
  sessionId: string;
  userId: string;
  message: string;
  moderationFlag?: boolean;
  timestamp: Date;
}

export interface PostFlair {
  id: string;
  communityId: string;
  name: string;
  color: string; // Hex color code
  icon?: string; // Icon identifier
  createdAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  communityId: string;
  userId: string;
  title: string;
  content: string;
  contentType: "text" | "image" | "video";
  flairId?: string;
  isExclusive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AutomoderatorRule {
  id: string;
  communityId: string;
  pattern: string;
  action: "flag" | "remove" | "ban";
  severity: number; // 1-10
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLog {
  id: string;
  userId: string;
  action: "create" | "read" | "update" | "delete" | "redact";
  resourceType: string;
  resourceId: string;
  details: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface Election {
  id: string;
  communityId: string;
  title: string;
  description: string;
  status: "draft" | "active" | "completed" | "cancelled";
  startDate: Date;
  endDate: Date;
  candidates: ElectionCandidate[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ElectionCandidate {
  id: string;
  electionId: string;
  userId: string;
  name: string;
  description: string;
  voteCount: number;
  createdAt: Date;
}

export interface ElectionVote {
  id: string;
  electionId: string;
  userId: string;
  candidateId: string;
  createdAt: Date;
}

export interface HelpCircle {
  id: string;
  communityId: string;
  title: string;
  description: string;
  location: {
    lat: number;
    lon: number;
    address?: string;
  };
  radiusMeters: number;
  status: "active" | "fulfilled" | "cancelled";
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface HelpCircleRequest {
  id: string;
  helpCircleId: string;
  requesterId: string;
  message: string;
  status: "pending" | "accepted" | "rejected" | "completed";
  createdAt: Date;
  updatedAt: Date;
}

export interface RotatingInteractionMode {
  id: string;
  communityId: string;
  mode: "chat" | "voice" | "video" | "text-only" | "anonymous";
  startTime: Date;
  endTime: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SeasonalTheme {
  id: string;
  communityId: string;
  name: string;
  description: string;
  themeConfig: {
    colors: {
      primary: string;
      secondary: string;
      background: string;
      text: string;
    };
    icons?: string;
    animations?: boolean;
    specialFeatures?: string[];
  };
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SurpriseEvent {
  id: string;
  communityId: string;
  title: string;
  description: string;
  eventType: "flash-chat" | "flash-game" | "flash-challenge" | "flash-giveaway";
  location?: {
    lat: number;
    lon: number;
    address?: string;
  };
  radiusMeters?: number;
  scheduledTime: Date;
  durationMinutes: number;
  status: "scheduled" | "active" | "completed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

export interface CommunityFeatureDrop {
  id: string;
  communityId: string;
  title: string;
  description: string;
  featureId: string;
  featureConfig: Record<string, any>;
  status: "draft" | "testing" | "released" | "cancelled";
  testGroupSize: number;
  testDurationDays: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommunityFeatureDropParticipant {
  id: string;
  featureDropId: string;
  userId: string;
  joinedAt: Date;
  feedback?: string;
  rating?: number;
  isActive: boolean;
}