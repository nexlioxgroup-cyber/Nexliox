import { Story, StoryView, Highlight, CreatorTier, StoryMode } from '../../domain/models';

export interface StoryService {
  createStory(story: Omit<Story, 'id' | 'createdAt'>): Promise<Story>;
  getStoryById(id: string): Promise<Story | null>;
  getStoriesByUserId(userId: string): Promise<Story[]>;
  updateStory(story: Story): Promise<Story>;
  deleteStory(id: string): Promise<void>;
  recordStoryView(view: Omit<StoryView, 'id' | 'createdAt'>): Promise<StoryView>;
  getStoryViews(storyId: string): Promise<StoryView[]>;
  saveToHighlights(userId: string, storyId: string): Promise<Highlight>;
  getHighlightsByUserId(userId: string): Promise<Highlight[]>;
  calculateStoryExpiry(creatorTier: CreatorTier): Date;
  
  // Expiry handling
  findExpiredStories(): Promise<Story[]>;
  cleanupExpiredStories(): Promise<number>;
  
  // Story blocking functionality
  blockStory(userId: string, storyId: string): Promise<void>;
  unblockStory(userId: string, storyId: string): Promise<void>;
  isStoryBlocked(userId: string, storyId: string): Promise<boolean>;
  
  // Functional Requirement: FR-C3 - Content Expiry (for temporary stories)
  createTemporaryStory(story: Omit<Story, 'id' | 'createdAt' | 'mode'>): Promise<Story>;
  
  // Functional Requirement: FR-C4 - View-Once Mode (for stories)
  createViewOnceStory(story: Omit<Story, 'id' | 'createdAt' | 'viewOnce'>): Promise<Story>;
  checkStoryViewStatus(storyId: string): Promise<{ canView: boolean; viewCount: number }>;
  
  // Functional Requirement: FR-CF4 - Living Posts (for evolving stories)
  createLivingStory(story: Omit<Story, 'id' | 'createdAt' | 'isEvolving'>): Promise<Story>;
  evolveStory(storyId: string, updates: Partial<Story>): Promise<Story>;
  getStoryEvolutionHistory(storyId: string): Promise<Story[]>;
  
  // Functional Requirement: FR-PIN1 - Pinglo status updates
  createStatusUpdate(userId: string, content: string, updateType?: string): Promise<Story>;
  getStatusUpdates(userId: string, limit?: number): Promise<Story[]>;
  
  // Functional Requirement: FR-PIX1 - Pixora stories features
  createPixoraStory(story: Omit<Story, 'id' | 'createdAt'> & { storyFormat: string }): Promise<Story>;
  applyStoryEffects(storyId: string, effects: string[]): Promise<Story>;
  archiveStory(storyId: string): Promise<void>;
  getArchivedStories(userId: string): Promise<Story[]>;
}