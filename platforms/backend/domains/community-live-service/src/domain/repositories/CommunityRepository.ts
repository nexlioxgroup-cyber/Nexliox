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
} from "../models/Community";

export interface CommunityRepository {
  // Community operations
  createCommunity(
    community: Omit<Community, "id" | "createdAt" | "updatedAt">,
  ): Promise<Community>;
  getCommunityById(id: string): Promise<Community | null>;
  updateCommunity(
    id: string,
    community: Partial<Community>,
  ): Promise<Community>;
  deleteCommunity(id: string): Promise<boolean>;
  getCommunitiesByOwner(ownerId: string): Promise<Community[]>;
  searchCommunities(
    query: string,
    limit: number,
    offset: number,
  ): Promise<Community[]>;

  // Community member operations
  addMember(
    member: Omit<CommunityMember, "id" | "joinedAt">,
  ): Promise<CommunityMember>;
  removeMember(communityId: string, userId: string): Promise<boolean>;
  getMembers(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityMember[]>;
  isMember(communityId: string, userId: string): Promise<boolean>;
  getMemberRole(
    communityId: string,
    userId: string,
  ): Promise<CommunityMember["role"] | null>;

  // Methods for background jobs
  findMembershipsExpiringSoon(days: number): Promise<CommunityMember[]>;
  findExpiredMemberships(): Promise<CommunityMember[]>;
  updateMember(
    memberId: string,
    updates: Partial<CommunityMember>,
  ): Promise<CommunityMember>;

  // Community transaction operations
  createTransaction(
    transaction: Omit<CommunityTransaction, "id" | "createdAt" | "updatedAt">,
  ): Promise<CommunityTransaction>;
  getTransactionById(id: string): Promise<CommunityTransaction | null>;
  getTransactionsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityTransaction[]>;
  getTransactionsByUser(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityTransaction[]>;
  updateTransaction(
    id: string,
    updates: Partial<CommunityTransaction>,
  ): Promise<CommunityTransaction>;

  // Live session operations
  createLiveSession(
    session: Omit<LiveSession, "id" | "createdAt" | "updatedAt">,
  ): Promise<LiveSession>;
  getLiveSessionById(id: string): Promise<LiveSession | null>;
  updateLiveSession(
    id: string,
    session: Partial<LiveSession>,
  ): Promise<LiveSession>;
  getLiveSessionsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<LiveSession[]>;
  getActiveLiveSessions(limit: number, offset: number): Promise<LiveSession[]>;

  // Methods for background jobs
  findEndedLiveSessionsWithoutRecording(): Promise<LiveSession[]>;
  findLiveSessionsForMetrics(since: Date): Promise<LiveSession[]>;
  findExpiredRecordings(expirationDate: Date): Promise<LiveSession[]>;

  // Live chat operations
  addChatMessage(chat: Omit<LiveChat, "id" | "timestamp">): Promise<LiveChat>;
  getChatMessages(
    sessionId: string,
    limit: number,
    offset: number,
  ): Promise<LiveChat[]>;
  moderateChatMessage(id: string, flag: boolean): Promise<LiveChat>;

  // Methods for chat message sanitization
  sanitizeChatMessage(message: string): string;

  // Post flair operations
  createPostFlair(
    flair: Omit<PostFlair, "id" | "createdAt" | "updatedAt">,
  ): Promise<PostFlair>;
  getPostFlairById(id: string): Promise<PostFlair | null>;
  getPostFlairsByCommunity(communityId: string): Promise<PostFlair[]>;
  updatePostFlair(id: string, flair: Partial<PostFlair>): Promise<PostFlair>;
  deletePostFlair(id: string): Promise<boolean>;

  // Post operations
  createPost(post: Omit<Post, "id" | "createdAt" | "updatedAt">): Promise<Post>;
  getPostById(id: string): Promise<Post | null>;
  getPostsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]>;
  getExclusivePostsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]>;
  updatePost(id: string, post: Partial<Post>): Promise<Post>;
  deletePost(id: string): Promise<boolean>;

  // Automoderator rule operations
  createAutomoderatorRule(
    rule: Omit<AutomoderatorRule, "id" | "createdAt" | "updatedAt">,
  ): Promise<AutomoderatorRule>;
  getAutomoderatorRuleById(id: string): Promise<AutomoderatorRule | null>;
  getAutomoderatorRulesByCommunity(
    communityId: string,
  ): Promise<AutomoderatorRule[]>;
  updateAutomoderatorRule(
    id: string,
    rule: Partial<AutomoderatorRule>,
  ): Promise<AutomoderatorRule>;
  deleteAutomoderatorRule(id: string): Promise<boolean>;

  // Methods for automoderation
  applyAutomoderatorRules(
    content: string,
    communityId: string,
  ): Promise<{ isFlagged: boolean; matchedRules: string[] }>;

  // Analytics methods
  getCommunityMemberCount(communityId: string): Promise<number>;
  getActiveLiveSessionCount(communityId: string): Promise<number>;
  getTotalLiveSessions(communityId: string): Promise<number>;
  getTotalRevenue(communityId: string): Promise<number>;
  getTopCommunitiesByMemberCount(
    limit: number,
  ): Promise<{ communityId: string; name: string; memberCount: number }[]>;
  getTopCommunitiesByActivityScore(
    limit: number,
  ): Promise<{ communityId: string; name: string; activityScore: number }[]>;

  // Audit log methods for DSR support
  createAuditLog(log: Omit<AuditLog, "id" | "createdAt">): Promise<AuditLog>;
  getAuditLogsByUser(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<AuditLog[]>;
  redactUserData(userId: string): Promise<void>;

  // Election methods
  createElection(election: Omit<Election, 'id' | 'createdAt' | 'updatedAt' | 'candidates'>): Promise<Election>;
  getElectionById(id: string): Promise<Election | null>;
  updateElection(id: string, updates: Partial<Omit<Election, 'id' | 'createdAt' | 'updatedAt' | 'candidates'>>): Promise<Election>;
  deleteElection(id: string): Promise<boolean>;
  addElectionCandidate(candidate: Omit<ElectionCandidate, 'id' | 'voteCount' | 'createdAt'>): Promise<ElectionCandidate>;
  removeElectionCandidate(id: string): Promise<boolean>;
  voteInElection(vote: Omit<ElectionVote, 'id' | 'createdAt'>): Promise<ElectionVote>;
  getElectionResults(electionId: string): Promise<ElectionCandidate[]>;
  getElectionsByCommunity(communityId: string, limit: number, offset: number): Promise<Election[]>;

  // Help Circle methods
  createHelpCircle(helpCircle: Omit<HelpCircle, 'id' | 'createdAt' | 'updatedAt'>): Promise<HelpCircle>;
  getHelpCircleById(id: string): Promise<HelpCircle | null>;
  updateHelpCircle(id: string, updates: Partial<Omit<HelpCircle, 'id' | 'createdAt' | 'updatedAt'>>): Promise<HelpCircle>;
  deleteHelpCircle(id: string): Promise<boolean>;
  getHelpCirclesByCommunity(communityId: string, limit: number, offset: number): Promise<HelpCircle[]>;
  createHelpCircleRequest(request: Omit<HelpCircleRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<HelpCircleRequest>;
  updateHelpCircleRequest(id: string, updates: Partial<Omit<HelpCircleRequest, 'id' | 'createdAt' | 'helpCircleId' | 'requesterId'>>): Promise<HelpCircleRequest>;
  getHelpCircleRequests(helpCircleId: string, limit: number, offset: number): Promise<HelpCircleRequest[]>;

  // Rotating Interaction Mode methods
  createRotatingInteractionMode(mode: Omit<RotatingInteractionMode, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<RotatingInteractionMode>;
  getActiveInteractionMode(communityId: string): Promise<RotatingInteractionMode | null>;
  getRotatingInteractionModes(communityId: string, limit: number, offset: number): Promise<RotatingInteractionMode[]>;
  updateRotatingInteractionMode(id: string, updates: Partial<RotatingInteractionMode>): Promise<RotatingInteractionMode>;

  // Seasonal Theme methods
  createSeasonalTheme(theme: Omit<SeasonalTheme, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<SeasonalTheme>;
  getActiveSeasonalTheme(communityId: string): Promise<SeasonalTheme | null>;
  getSeasonalThemes(communityId: string, limit: number, offset: number): Promise<SeasonalTheme[]>;
  updateSeasonalTheme(id: string, updates: Partial<SeasonalTheme>): Promise<SeasonalTheme>;

  // Surprise Event methods
  createSurpriseEvent(event: Omit<SurpriseEvent, 'id' | 'createdAt' | 'updatedAt'>): Promise<SurpriseEvent>;
  getSurpriseEventById(id: string): Promise<SurpriseEvent | null>;
  getActiveSurpriseEvents(communityId: string, limit: number, offset: number): Promise<SurpriseEvent[]>;
  updateSurpriseEvent(id: string, updates: Partial<Omit<SurpriseEvent, 'id' | 'createdAt' | 'updatedAt' | 'communityId'>>): Promise<SurpriseEvent>;

  // Community Feature Drop methods
  createCommunityFeatureDrop(drop: Omit<CommunityFeatureDrop, 'id' | 'createdAt' | 'updatedAt'>): Promise<CommunityFeatureDrop>;
  getCommunityFeatureDropById(id: string): Promise<CommunityFeatureDrop | null>;
  getCommunityFeatureDrops(communityId: string, limit: number, offset: number): Promise<CommunityFeatureDrop[]>;
  joinFeatureDropTest(participant: Omit<CommunityFeatureDropParticipant, 'id' | 'joinedAt' | 'isActive'>): Promise<CommunityFeatureDropParticipant>;
  leaveFeatureDropTest(featureDropId: string, userId: string): Promise<boolean>;
  updateFeatureDropParticipant(featureDropId: string, userId: string, updates: Partial<Omit<CommunityFeatureDropParticipant, 'id' | 'joinedAt' | 'featureDropId' | 'userId'>>): Promise<CommunityFeatureDropParticipant>;

  // Discovery radius methods
  getUserDiscoveryRadius(userId: string): Promise<number | null>;
  setUserDiscoveryRadius(userId: string, radiusMeters: number): Promise<number>;
}
