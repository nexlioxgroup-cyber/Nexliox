// Community model
export interface Community {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  type: 'public' | 'private' | 'restricted';
  visibility: 'public' | 'private' | 'friends_only';
  memberCount: number;
  maxMembers: number;
  category: string;
  tags: string[];
  coverImage?: string;
  profileImage?: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Community Member model
export interface CommunityMember {
  id: string;
  communityId: string;
  userId: string;
  role: 'admin' | 'moderator' | 'member' | 'guest';
  joinedAt: Date;
  isBanned: boolean;
  isMuted: boolean;
  muteUntil?: Date;
  isVerified: boolean;
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Live Stream model
export interface LiveStream {
  id: string;
  title: string;
  description: string;
  streamerId: string;
  communityId?: string;
  startTime: Date;
  endTime?: Date;
  status: 'scheduled' | 'live' | 'ended' | 'cancelled';
  viewersCount: number;
  maxViewers: number;
  streamKey: string;
  streamUrl: string;
  thumbnail?: string;
  isRecording: boolean;
  isArchived: boolean;
  category: string;
  tags: string[];
  viewerMuted: boolean;
  chatEnabled: boolean;
  privacyLevel: 'public' | 'community_only' | 'followers_only' | 'private';
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Live Stream Viewer model
export interface LiveStreamViewer {
  id: string;
  streamId: string;
  userId: string;
  joinedAt: Date;
  leftAt?: Date;
  isActive: boolean;
  isModerator: boolean;
  isBanned: boolean;
  banReason?: string;
  banUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Live Stream Chat Message model
export interface LiveStreamChatMessage {
  id: string;
  streamId: string;
  userId: string;
  message: string;
  messageType: 'text' | 'gift' | 'system' | 'moderation';
  isDeleted: boolean;
  isPinned: boolean;
  parentId?: string; // For reply messages
  createdAt: Date;
  updatedAt: Date;
}

// Community Event model
export interface CommunityEvent {
  id: string;
  communityId: string;
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  timezone: string;
  location?: string;
  locationType: 'physical' | 'virtual' | 'hybrid';
  virtualUrl?: string;
  maxAttendees: number;
  currentAttendees: number;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  isLive: boolean;
  liveStreamId?: string;
  coverImage?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Community Post model
export interface CommunityPost {
  id: string;
  communityId: string;
  authorId: string;
  title: string;
  content: string;
  contentType: 'text' | 'image' | 'video' | 'link' | 'poll';
  status: 'draft' | 'published' | 'archived';
  visibility: 'public' | 'community_only' | 'members_only';
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isPinned: boolean;
  isFeatured: boolean;
  tags: string[];
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Community Poll model
export interface CommunityPoll {
  id: string;
  communityId: string;
  postId: string;
  question: string;
  options: {
    id: string;
    text: string;
    voteCount: number;
  }[];
  totalVotes: number;
  isMultipleChoice: boolean;
  isClosed: boolean;
  closesAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Community Moderation model
export interface CommunityModeration {
  id: string;
  communityId: string;
  moderatorId: string;
  targetUserId: string;
  targetType: 'user' | 'post' | 'comment' | 'stream';
  targetId: string;
  action: 'ban' | 'mute' | 'warn' | 'remove_content' | 'pin' | 'feature';
  reason: string;
  duration?: number; // in minutes
  createdAt: Date;
  resolvedAt?: Date;
  isResolved: boolean;
}

// Community Notification model
export interface CommunityNotification {
  id: string;
  communityId: string;
  userId: string;
  type: 'new_post' | 'new_member' | 'event_reminder' | 'stream_started' | 'moderation_action' | 'mention';
  title: string;
  message: string;
  isRead: boolean;
  readAt?: Date;
  actionUrl?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
