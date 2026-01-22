import { StoryView } from '../models';

export interface StoryViewRepository {
  create(view: StoryView): Promise<StoryView>;
  findByStoryId(storyId: string): Promise<StoryView[]>;
  findByViewerId(viewerId: string): Promise<StoryView[]>;
  deleteByStoryId(storyId: string): Promise<void>;
}