// HiveSphere Types - Community/Forum Mini-App

export interface Community {
  id: string;
  name: string;
  displayName: string;
  description: string;
  shortDescription?: string;
  rules: CommunityRule[];
  bannerUrl?: string;
  iconUrl?: string;
  memberCount: number;
  onlineCount: number;
  postCount: number;
  moderators: Moderator[];
  flairs: Flair[];
  createdAt: string;
  updatedAt: string;
  isNsfw: boolean;
  isPrivate: boolean;
  isRestricted: boolean;
  allowedPostTypes: PostType[];
  customEmojis?: CustomEmoji[];
  themeColor?: string;
  primaryColor?: string;
  sidebarWidgets?: SidebarWidget[];
  tags: string[];
}

export interface CommunityRule {
  id: string;
  order: number;
  title: string;
  description: string;
  reportReason?: string;
}

export interface Moderator {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  role: 'admin' | 'moderator' | 'helper';
  permissions: ModeratorPermission[];
  addedAt: string;
}

export type ModeratorPermission =
  | 'all'
  | 'access'
  | 'config'
  | 'flair'
  | 'mail'
  | 'posts'
  | 'wiki'
  | 'chat';

export interface Flair {
  id: string;
  text: string;
  backgroundColor: string;
  textColor: string;
  emoji?: string;
  isEditable: boolean;
  isModOnly: boolean;
  cssClass?: string;
}

export interface UserFlair {
  id: string;
  userId: string;
  communityId: string;
  text: string;
  backgroundColor: string;
  textColor: string;
  emoji?: string;
}

export type PostType = 'text' | 'link' | 'image' | 'video' | 'poll' | 'crosspost';

export interface Post {
  id: string;
  communityId: string;
  communityName: string;
  communityIcon?: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatarUrl?: string;
  authorFlair?: UserFlair;
  title: string;
  content?: string;
  contentHtml?: string;
  type: PostType;
  url?: string;
  thumbnailUrl?: string;
  mediaItems?: MediaItem[];
  poll?: Poll;
  crosspostId?: string;
  crosspostData?: Post;
  flair?: Flair;
  upvotes: number;
  downvotes: number;
  score: number;
  voteStatus: 'up' | 'down' | null;
  commentCount: number;
  awards: AwardGiven[];
  awardCount: number;
  createdAt: string;
  updatedAt: string;
  editedAt?: string;
  isPinned: boolean;
  isLocked: boolean;
  isNsfw: boolean;
  isSpoiler: boolean;
  isOC: boolean;
  isArchived: boolean;
  isRemoved: boolean;
  removedReason?: string;
  savedAt?: string;
  hiddenAt?: string;
  permalink: string;
}

export interface MediaItem {
  id: string;
  type: 'image' | 'video' | 'gif';
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
  duration?: number;
  caption?: string;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  endsAt: string;
  hasEnded: boolean;
  userVotedOptionId?: string;
  allowMultiple: boolean;
}

export interface PollOption {
  id: string;
  text: string;
  voteCount: number;
  percentage: number;
}

export interface Comment {
  id: string;
  postId: string;
  parentId?: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatarUrl?: string;
  authorFlair?: UserFlair;
  isAuthorOP: boolean;
  isAuthorMod: boolean;
  isAuthorAdmin: boolean;
  content: string;
  contentHtml: string;
  upvotes: number;
  downvotes: number;
  score: number;
  voteStatus: 'up' | 'down' | null;
  awards: AwardGiven[];
  awardCount: number;
  replies: Comment[];
  replyCount: number;
  depth: number;
  createdAt: string;
  updatedAt: string;
  editedAt?: string;
  isCollapsed: boolean;
  isRemoved: boolean;
  removedReason?: string;
  isDeleted: boolean;
  permalink: string;
}

export interface Award {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  price: number;
  coinReward: number;
  premiumDays: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'community' | 'premium' | 'special';
  isEnabled: boolean;
}

export interface AwardGiven {
  id: string;
  awardId: string;
  awardName: string;
  awardIconUrl: string;
  count: number;
}

export interface ModAction {
  id: string;
  communityId: string;
  type: ModActionType;
  targetType: 'post' | 'comment' | 'user';
  targetId: string;
  moderatorId: string;
  moderatorUsername: string;
  reason?: string;
  details?: string;
  duration?: number;
  createdAt: string;
  expiresAt?: string;
  isReversed: boolean;
  reversedAt?: string;
  reversedBy?: string;
}

export type ModActionType =
  | 'approve'
  | 'remove'
  | 'spam'
  | 'ban'
  | 'unban'
  | 'mute'
  | 'unmute'
  | 'lock'
  | 'unlock'
  | 'sticky'
  | 'unsticky'
  | 'distinguish'
  | 'ignore_reports'
  | 'flair'
  | 'nsfw'
  | 'spoiler';

export interface Report {
  id: string;
  communityId: string;
  targetType: 'post' | 'comment' | 'user' | 'message';
  targetId: string;
  reporterId: string;
  reporterUsername: string;
  reason: string;
  customReason?: string;
  description?: string;
  targetPreview?: string;
  status: 'pending' | 'reviewed' | 'actioned' | 'dismissed' | 'resolved';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  actionTaken?: string;
}

export interface Ban {
  id: string;
  communityId: string;
  userId: string;
  username: string;
  bannedById: string;
  bannedByUsername: string;
  reason: string;
  message?: string;
  isPermanent: boolean;
  duration?: number;
  createdAt: string;
  expiresAt?: string;
  note?: string;
}

export interface Subscription {
  id: string;
  userId: string;
  communityId: string;
  communityName: string;
  communityIcon?: string;
  notificationLevel: 'all' | 'frequent' | 'low' | 'off';
  isFavorite: boolean;
  subscribedAt: string;
}

export interface CustomEmoji {
  id: string;
  name: string;
  imageUrl: string;
  createdAt: string;
  createdBy: string;
}

export interface SidebarWidget {
  id: string;
  type: 'text' | 'rules' | 'moderators' | 'button' | 'image' | 'calendar' | 'community_list';
  title?: string;
  content?: string;
  order: number;
}

export type PostSortType = 'hot' | 'new' | 'top' | 'rising' | 'controversial' | 'best';

export type TopTimeRange = 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';

export type CommentSortType = 'best' | 'top' | 'new' | 'controversial' | 'old' | 'qa';

export interface SearchFilters {
  query: string;
  type?: 'post' | 'community' | 'user';
  community?: string;
  author?: string;
  sort?: PostSortType;
  timeRange?: TopTimeRange;
  nsfw?: boolean;
  selfPosts?: boolean;
  links?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor?: string;
  hasMore: boolean;
  totalCount?: number;
}

export interface VoteResponse {
  success: boolean;
  newScore: number;
  voteStatus: 'up' | 'down' | null;
}

export interface CreatePostInput {
  communityId: string;
  title: string;
  type: PostType;
  content?: string;
  url?: string;
  mediaItems?: File[];
  pollOptions?: string[];
  pollDuration?: number;
  flairId?: string;
  isNsfw?: boolean;
  isSpoiler?: boolean;
  isOC?: boolean;
  sendReplies?: boolean;
}

export interface CreateCommentInput {
  postId: string;
  parentId?: string;
  content: string;
}

export interface CommunitySettings {
  id: string;
  communityId: string;
  allowPolls: boolean;
  allowCrossposting: boolean;
  allowImages: boolean;
  allowVideos: boolean;
  allowLinks: boolean;
  restrictPosting: boolean;
  approvedPostersOnly: boolean;
  suggestedSort: CommentSortType;
  spoilersEnabled: boolean;
  showMediaPreview: boolean;
  allowPredictions: boolean;
  welcomeMessage?: string;
  postGuidelines?: string;
  banMessage?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  karma: {
    post: number;
    comment: number;
    awardee: number;
    awarder: number;
    total: number;
  };
  cakeDay: string;
  isFollowing: boolean;
  followerCount: number;
  followingCount: number;
  isPremium: boolean;
  badges: string[];
  trophies: Trophy[];
}

export interface Trophy {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  awardedAt: string;
}

export interface Notification {
  id: string;
  type: 'reply' | 'mention' | 'upvote' | 'award' | 'mod_action' | 'message';
  title: string;
  body: string;
  link: string;
  imageUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  senderUsername: string;
  recipientId: string;
  recipientUsername: string;
  subject: string;
  body: string;
  bodyHtml: string;
  isRead: boolean;
  createdAt: string;
}
