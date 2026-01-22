// Story model
export interface Story {
  id: string;
  userId: string;
  userPersonaId: string;
  type: 'image' | 'video' | 'text' | 'mixed';
  content: string;
  mediaUrls: string[];
  caption?: string;
  viewCount: number;
  expiry: Date; // Stories expire after a certain time (default 24 hours)
  privacy: 'public' | 'friends' | 'persona_only' | 'private';
  allowReplies: boolean;
  allowSharing: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Story view model
export interface StoryView {
  id: string;
  storyId: string;
  userId: string;
  viewedAt: Date;
}

// Story reaction model
export interface StoryReaction {
  id: string;
  storyId: string;
  userId: string;
  reactionType: 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry' | 'supportive';
  createdAt: Date;
}

// Story reply model
export interface StoryReply {
  id: string;
  storyId: string;
  userId: string;
  reply: string;
  createdAt: Date;
  updatedAt: Date;
}

// Story share model
export interface StoryShare {
  id: string;
  storyId: string;
  userId: string;
  sharedWithUserId?: string; // If shared with a specific user
  sharedWithGroupId?: string; // If shared with a group
  shareType: 'direct' | 'group' | 'public';
  createdAt: Date;
}