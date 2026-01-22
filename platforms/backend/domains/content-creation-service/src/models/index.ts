// Content model
export interface Content {
  id: string;
  authorId: string;
  authorPersonaId: string;
  type: 'text' | 'image' | 'video' | 'interactive' | 'story' | 'reel';
  title?: string;
  content: string;
  mediaUrls: string[];
  isCollaborative: boolean;
  collaborators: string[];
  expiry?: Date;
  viewOnce: boolean;
  allowDownload: boolean;
  watermark: boolean;
  privacy: 'public' | 'friends' | 'persona_only' | 'private';
  createdAt: Date;
  updatedAt: Date;
}

// CollaborativeContent model
export interface CollaborativeContent {
  id: string;
  baseContentId: string;
  contributors: string[];
  versionHistory: Array<{
    version: number;
    content: string;
    contributorId: string;
    timestamp: Date;
    changes: string;
  }>;
  currentVersion: number;
  conflictResolution: {
    conflicts: string[];
    resolvedBy: string;
    resolutionNotes: string;
  };
  lastModifiedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// AIEnhancement model
export interface AIEnhancement {
  id: string;
  contentId: string;
  enhancementType: 'noise_removal' | 'color_grading' | 'stabilization' | 'caption' | 'hashtag' | 'cinematic_animation';
  originalUrl: string;
  enhancedUrl?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  metadata: Record<string, any>;
  createdAt: Date;
  completedAt?: Date;
}

// InteractiveStory model
export interface InteractiveStory {
  id: string;
  title: string;
  authorId: string;
  authorPersonaId: string;
  chapters: string[]; // Array of content IDs
  contributors: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// StoryChapter model
export interface StoryChapter {
  id: string;
  storyId: string;
  contentId: string;
  authorId: string;
  authorPersonaId: string;
  sequence: number;
  createdAt: Date;
}

// CollaborativeBoard model
export interface CollaborativeBoard {
  id: string;
  title: string;
  type: 'playlist' | 'moodboard' | 'ideaboard';
  ownerId: string;
  ownerPersonaId: string;
  collaborators: string[];
  items: Array<{
    id: string;
    contentId: string;
    position: number;
    addedBy: string;
    addedAt: Date;
    metadata: Record<string, any>;
  }>;
  privacy: 'public' | 'friends' | 'persona_only' | 'private';
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}