// FeedItem model
export interface FeedItem {
  id: string;
  contentId: string;
  authorId: string;
  authorPersonaId: string;
  mood?: 'bored' | 'stressed' | 'curious' | 'neutral';
  priority: number;
  visibility: 'public' | 'friends' | 'persona_only' | 'private';
  createdAt: Date;
  updatedAt: Date;
}

// FeedConfiguration model
export interface FeedConfiguration {
  id: string;
  userId: string;
  personaId: string;
  feedType: 'adaptive' | 'chronological' | 'custom_priority' | 'zero_algorithm';
  moodSettings: {
    bored?: {
      prioritize: string[];
      contentFilters: {
        include: string[];
        exclude: string[];
      };
      feedBehavior: {
        refreshRate: number; // in seconds
        contentRatio: {
          interactive: number; // percentage
          live: number;
          creative: number;
        };
      };
    };
    stressed?: {
      prioritize: string[];
      contentFilters: {
        include: string[];
        exclude: string[];
      };
      feedBehavior: {
        refreshRate: number; // in seconds
        contentRatio: {
          calming: number; // percentage
          supportive: number;
          lowStimulus: number;
        };
      };
    };
    curious?: {
      prioritize: string[];
      contentFilters: {
        include: string[];
        exclude: string[];
      };
      feedBehavior: {
        refreshRate: number; // in seconds
        contentRatio: {
          longForm: number; // percentage
          debates: number;
          learning: number;
        };
      };
    };
    neutral?: {
      contentFilters: {
        include: string[];
        exclude: string[];
      };
      feedBehavior: {
        refreshRate: number; // in seconds
      };
    };
  };
  contentPreferences: {
    exclude?: string[];
    include?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

// MoodInference model
export interface MoodInference {
  id: string;
  userId: string;
  personaId: string;
  mood: 'bored' | 'stressed' | 'curious' | 'neutral';
  confidence: number; // 0-100
  interactionPatterns: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Ritual model
export interface Ritual {
  id: string;
  type: 'daily_duo' | 'memory_thread' | 'ping_moment';
  participants: string[];
  creatorId: string;
  creatorPersonaId: string;
  content: Record<string, any>;
  createdAt: Date;
  expiresAt?: Date;
}

// DailyDuo model
export interface DailyDuo {
  id: string;
  participants: [string, string]; // Exactly 2 participants
  activityType: 'collaborative_drawing' | 'prompt_answering' | 'meme_creation';
  content: Record<string, any>;
  duration: number; // in seconds
  createdAt: Date;
  completedAt?: Date;
}