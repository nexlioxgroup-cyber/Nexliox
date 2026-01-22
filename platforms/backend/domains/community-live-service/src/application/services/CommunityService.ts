import {
  Community,
  CommunityMember,
  CommunityTransaction,
  LiveSession,
  LiveChat,
  PostFlair,
  Post,
  AutomoderatorRule,
  AuditLog,
  Election,
  ElectionCandidate,
  ElectionVote,
  HelpCircle,
  HelpCircleRequest,
  RotatingInteractionMode,
  SeasonalTheme,
  SurpriseEvent,
  CommunityFeatureDrop,
  CommunityFeatureDropParticipant,
} from "../../domain/models/Community";
import { UserProfileServiceClient } from "../../infrastructure/services/UserProfileServiceClient";
import { AIGatewayClient } from "../../infrastructure/services/AIGatewayClient";
import {
  VideoServiceClient,
  StreamSession,
  Recording,
} from "../../infrastructure/services/VideoServiceClient";
import { PaymentsServiceClient } from "../../infrastructure/services/PaymentsServiceClient";

// Interface for live session replay
export interface LiveSessionReplay {
  id: string;
  communityId: string;
  recordingRef: string;
  durationSeconds: number;
  startedAt: Date;
  endedAt: Date;
  chatMessages: LiveChat[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CommunityService {
  // Community operations
  createCommunity(
    name: string,
    description: string,
    type: "public" | "private" | "premium",
    joinFee: number,
    currency: string,
    ownerId: string,
  ): Promise<Community>;

  getCommunity(id: string): Promise<Community>;

  updateCommunity(
    id: string,
    updates: Partial<
      Omit<Community, "id" | "createdAt" | "updatedAt" | "ownerId">
    >,
  ): Promise<Community>;

  deleteCommunity(id: string): Promise<boolean>;

  searchCommunities(
    query: string,
    limit: number,
    offset: number,
  ): Promise<Community[]>;

  // Membership operations
  joinCommunity(communityId: string, userId: string): Promise<CommunityMember>;

  leaveCommunity(communityId: string, userId: string): Promise<boolean>;

  getCommunityMembers(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityMember[]>;

  isUserMember(communityId: string, userId: string): Promise<boolean>;

  getUserRole(
    communityId: string,
    userId: string,
  ): Promise<CommunityMember["role"] | null>;

  // Premium community operations
  convertToPremium(
    communityId: string,
    joinFee: number,
    currency: string,
  ): Promise<Community>;

  purchaseMembership(
    communityId: string,
    userId: string,
  ): Promise<CommunityTransaction>;

  // Live session operations
  startLiveSession(communityId: string, userId: string): Promise<LiveSession>;

  endLiveSession(sessionId: string): Promise<LiveSession>;

  getLiveSessions(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<LiveSession[]>;

  getActiveLiveSessions(limit: number, offset: number): Promise<LiveSession[]>;

  // Video streaming operations
  startVideoStream(communityId: string, userId: string): Promise<StreamSession>;

  endVideoStream(streamSessionId: string): Promise<StreamSession>;

  getStreamRecording(streamSessionId: string): Promise<Recording | null>;

  // Live session replay operations
  getLiveSessionReplay(sessionId: string): Promise<LiveSessionReplay>;

  // Additional live session operations for background jobs
  updateLiveSession(
    sessionId: string,
    updates: Partial<LiveSession>,
  ): Promise<LiveSession>;

  // Live chat operations
  sendChatMessage(
    sessionId: string,
    userId: string,
    message: string,
  ): Promise<LiveChat>;

  getChatMessages(
    sessionId: string,
    limit: number,
    offset: number,
  ): Promise<LiveChat[]>;

  moderateChatMessage(id: string, flag: boolean): Promise<LiveChat>;

  // AI moderation for chat messages
  moderateChatMessageWithAI(content: string, userId: string): Promise<boolean>;
  reportModerationFeedback(
    contentId: string,
    actualDecision: "allow" | "block",
  ): Promise<void>;

  // Background job operations
  findMembershipsExpiringSoon(days: number): Promise<CommunityMember[]>;
  findExpiredMemberships(): Promise<CommunityMember[]>;
  updateMember(
    memberId: string,
    updates: Partial<CommunityMember>,
  ): Promise<CommunityMember>;
  findEndedLiveSessionsWithoutRecording(): Promise<LiveSession[]>;
  findLiveSessionsForMetrics(since: Date): Promise<LiveSession[]>;
  findExpiredRecordings(expirationDate: Date): Promise<LiveSession[]>;
  sanitizeChatMessage(message: string): string;

  // Audio room operations
  createAudioRoom(
    communityId: string,
    name: string,
    description: string,
  ): Promise<LiveSession>;
  joinAudioRoom(sessionId: string, userId: string): Promise<void>;
  leaveAudioRoom(sessionId: string, userId: string): Promise<void>;
  getAudioRoomParticipants(
    sessionId: string,
  ): Promise<{ userId: string; joinedAt: Date }[]>;

  // Time-bound room operations
  createTimeBoundRoom(
    communityId: string,
    name: string,
    description: string,
    durationMinutes: number,
    maxParticipants?: number,
  ): Promise<LiveSession>;
  joinTimeBoundRoom(sessionId: string, userId: string): Promise<void>;
  leaveTimeBoundRoom(sessionId: string, userId: string): Promise<void>;
  getTimeBoundRoomParticipants(sessionId: string): Promise<{ userId: string; joinedAt: Date }[]>;
  endRoomEarly(sessionId: string, userId: string): Promise<LiveSession>;
  isRoomActive(sessionId: string): Promise<boolean>;

  // Co-watching session operations
  createCoWatchingSession(
    communityId: string,
    name: string,
    description: string,
    contentId: string,
    durationMinutes?: number,
  ): Promise<LiveSession>;
  joinCoWatchingSession(sessionId: string, userId: string): Promise<void>;
  leaveCoWatchingSession(sessionId: string, userId: string): Promise<void>;
  getCoWatchingSessionParticipants(sessionId: string): Promise<{ userId: string; joinedAt: Date }[]>;
  syncCoWatchingPlayback(sessionId: string, userId: string, position: number, action: 'play' | 'pause' | 'seek'): Promise<void>;
  getCoWatchingPlaybackState(sessionId: string): Promise<{ position: number; isPlaying: boolean; lastUpdatedBy: string; timestamp: Date }>;

  // Exclusive content operations
  createExclusiveContent(
    communityId: string,
    title: string,
    content: string,
    contentType: "text" | "image" | "video",
  ): Promise<{
    id: string;
    communityId: string;
    title: string;
    content: string;
    contentType: string;
    createdAt: Date;
  }>;
  getExclusiveContent(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<
    {
      id: string;
      communityId: string;
      title: string;
      content: string;
      contentType: string;
      createdAt: Date;
    }[]
  >;

  // Analytics operations
  getCommunityAnalytics(
    communityId: string,
  ): Promise<{
    memberCount: number;
    activeSessionCount: number;
    totalSessions: number;
    totalRevenue: number;
  }>;
  getCommunityLeaderboard(
    limit: number,
  ): Promise<
    {
      communityId: string;
      name: string;
      memberCount: number;
      activityScore: number;
    }[]
  >;

  // Automoderator operations
  createAutomoderatorRule(
    communityId: string,
    rule: {
      pattern: string;
      action: "flag" | "remove" | "ban";
      severity: number;
    },
  ): Promise<{
    id: string;
    communityId: string;
    pattern: string;
    action: string;
    severity: number;
    createdAt: Date;
  }>;
  getAutomoderatorRules(
    communityId: string,
  ): Promise<
    {
      id: string;
      communityId: string;
      pattern: string;
      action: string;
      severity: number;
      createdAt: Date;
    }[]
  >;
  applyAutomoderatorRules(
    content: string,
    communityId: string,
  ): Promise<{ isFlagged: boolean; matchedRules: string[] }>;

  // Post flair operations
  createPostFlair(
    communityId: string,
    name: string,
    color: string,
    icon?: string,
  ): Promise<PostFlair>;
  getPostFlairs(communityId: string): Promise<PostFlair[]>;
  updatePostFlair(
    id: string,
    updates: Partial<Omit<PostFlair, "id" | "createdAt" | "updatedAt">>,
  ): Promise<PostFlair>;
  deletePostFlair(id: string): Promise<boolean>;

  // Post operations
  createPost(
    communityId: string,
    userId: string,
    title: string,
    content: string,
    contentType: "text" | "image" | "video",
    flairId?: string,
    isExclusive?: boolean,
  ): Promise<Post>;
  getPosts(communityId: string, limit: number, offset: number): Promise<Post[]>;
  getExclusivePosts(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]>;
  updatePost(
    id: string,
    updates: Partial<
      Omit<Post, "id" | "createdAt" | "updatedAt" | "communityId" | "userId">
    >,
  ): Promise<Post>;
  deletePost(id: string): Promise<boolean>;

  // Service client setters
  setUserProfileServiceClient(
    userProfileServiceClient: UserProfileServiceClient,
  ): void;
  setAIGatewayClient(aiGatewayClient: AIGatewayClient): void;
  setVideoServiceClient(videoServiceClient: VideoServiceClient): void;
  setPaymentsServiceClient(paymentsServiceClient: PaymentsServiceClient): void;

  // New clients for discovery and settings
  setUserSettingsClient(userSettingsClient: import("../../infrastructure/services/UserSettingsServiceClient").UserSettingsServiceClient): void;
  setSearchDiscoveryClient(searchDiscoveryClient: import("../../infrastructure/services/SearchDiscoveryServiceClient").SearchDiscoveryServiceClient): void;

  // Audit log methods for DSR support
  createAuditLog(
    userId: string,
    action: "create" | "read" | "update" | "delete" | "redact",
    resourceType: string,
    resourceId: string,
    details: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void>;

  getAuditLogsByUser(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<AuditLog[]>;

  redactUserData(userId: string): Promise<void>;

  // Election methods
  createElection(
    communityId: string,
    title: string,
    description: string,
    startDate: Date,
    endDate: Date,
    ownerId: string,
  ): Promise<Election>;

  getElection(id: string): Promise<Election>;

  updateElection(id: string, updates: Partial<Omit<Election, 'id' | 'createdAt' | 'updatedAt' | 'candidates'>>): Promise<Election>;

  deleteElection(id: string): Promise<boolean>;

  addElectionCandidate(electionId: string, userId: string, name: string, description: string): Promise<ElectionCandidate>;

  removeElectionCandidate(candidateId: string): Promise<boolean>;

  voteInElection(electionId: string, userId: string, candidateId: string): Promise<ElectionVote>;

  getElectionResults(electionId: string): Promise<ElectionCandidate[]>;

  // Help Circle methods
  createHelpCircle(
    communityId: string,
    title: string,
    description: string,
    location: { lat: number; lon: number; address?: string },
    radiusMeters: number,
    ownerId: string,
  ): Promise<HelpCircle>;

  getHelpCircle(id: string): Promise<HelpCircle>;

  updateHelpCircle(id: string, updates: Partial<Omit<HelpCircle, 'id' | 'createdAt' | 'updatedAt'>>): Promise<HelpCircle>;

  deleteHelpCircle(id: string): Promise<boolean>;

  requestHelpFromCircle(helpCircleId: string, requesterId: string, message: string): Promise<HelpCircleRequest>;

  updateHelpCircleRequest(id: string, updates: Partial<Omit<HelpCircleRequest, 'id' | 'createdAt' | 'helpCircleId' | 'requesterId'>>): Promise<HelpCircleRequest>;

  getHelpCircleRequests(helpCircleId: string): Promise<HelpCircleRequest[]>;

  // Rotating Interaction Mode methods
  createRotatingInteractionMode(
    communityId: string,
    mode: 'chat' | 'voice' | 'video' | 'text-only' | 'anonymous',
    startTime: Date,
    endTime: Date,
  ): Promise<RotatingInteractionMode>;

  getActiveInteractionMode(communityId: string): Promise<RotatingInteractionMode | null>;

  getRotatingInteractionModes(communityId: string): Promise<RotatingInteractionMode[]>;

  // Seasonal Theme methods
  createSeasonalTheme(
    communityId: string,
    name: string,
    description: string,
    themeConfig: any,
    startDate: Date,
    endDate: Date,
  ): Promise<SeasonalTheme>;

  getActiveSeasonalTheme(communityId: string): Promise<SeasonalTheme | null>;

  getSeasonalThemes(communityId: string): Promise<SeasonalTheme[]>;

  // Surprise Event methods
  createSurpriseEvent(
    communityId: string,
    title: string,
    description: string,
    eventType: 'flash-chat' | 'flash-game' | 'flash-challenge' | 'flash-giveaway',
    scheduledTime: Date,
    durationMinutes: number,
    location?: { lat: number; lon: number; address?: string },
    radiusMeters?: number,
  ): Promise<SurpriseEvent>;

  getActiveSurpriseEvents(communityId: string): Promise<SurpriseEvent[]>;

  getSurpriseEvent(id: string): Promise<SurpriseEvent>;

  updateSurpriseEvent(id: string, updates: Partial<Omit<SurpriseEvent, 'id' | 'createdAt' | 'updatedAt' | 'communityId'>>): Promise<SurpriseEvent>;

  // Community Feature Drop methods
  createCommunityFeatureDrop(
    communityId: string,
    title: string,
    description: string,
    featureId: string,
    featureConfig: Record<string, any>,
    testGroupSize: number,
    testDurationDays: number,
  ): Promise<CommunityFeatureDrop>;

  getCommunityFeatureDrop(id: string): Promise<CommunityFeatureDrop>;

  getCommunityFeatureDrops(communityId: string): Promise<CommunityFeatureDrop[]>;

  joinFeatureDropTest(featureDropId: string, userId: string): Promise<CommunityFeatureDropParticipant>;

  leaveFeatureDropTest(featureDropId: string, userId: string): Promise<boolean>;

  updateFeatureDropParticipant(
    featureDropId: string,
    userId: string,
    feedback?: string,
    rating?: number,
  ): Promise<CommunityFeatureDropParticipant>;
}
