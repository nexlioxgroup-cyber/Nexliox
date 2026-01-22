export enum StoryType {
  IMAGE = 'image',
  VIDEO = 'video',
  TEXT = 'text'
}

export enum StoryVisibility {
  PUBLIC = 'public',
  FOLLOWERS = 'followers',
  PRIVATE = 'private'
}

export enum ModerationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum CreatorTier {
  STANDARD = 'standard',
  PREMIUM = 'premium',
  VERIFIED = 'verified'
}

export interface InteractiveElement {
  id: string;
  type: 'poll' | 'sticker' | 'reaction';
  position: {
    x: number;
    y: number;
  };
  data: Record<string, any>;
}

export enum StoryMode {
  TEMPORARY = 'temporary',
  PERMANENT = 'permanent',
  LIVING = 'living'
}

export interface Story {
  id: string;
  userId: string;
  mediaRefs: string[];
  type: StoryType;
  interactiveElements?: InteractiveElement[];
  visibility: StoryVisibility;
  moderationStatus: ModerationStatus;
  creatorTier?: CreatorTier;
  createdAt: Date;
  expiresAt: Date;
  
  // Functional Requirement: FR-C3 - Content Expiry
  mode?: StoryMode;
  
  // Functional Requirement: FR-C4 - View-Once Mode
  viewOnce?: boolean;
  viewCount?: number;
  
  // Functional Requirement: FR-CF4 - Living Posts
  isEvolving?: boolean;
  parentStoryId?: string;
  
  // Functional Requirement: FR-PIN1 - Pinglo status updates
  isStatusUpdate?: boolean;
  statusUpdateType?: string;
  
  // Functional Requirement: FR-PIX1 - Pixora stories features
  storyFormat?: string;
  storyEffects?: string[];
  isArchived?: boolean;
}