import { StoryView } from '../models';

// For now, we'll use StoryView as the interaction model
// In a real implementation, we would have a separate StoryInteraction model
export interface StoryInteractionRepository {
  create(view: StoryView): Promise<StoryView>;
  findByStoryId(storyId: string): Promise<StoryView[]>;
  findByViewerId(viewerId: string): Promise<StoryView[]>;
  deleteByStoryId(storyId: string): Promise<void>;
  
  // Additional methods for interaction aggregation
  findRecentInteractions(since: Date): Promise<StoryView[]>;
  aggregateInteractions(since: Date): Promise<{ storyId: string; interactionCount: number }[]>;
}