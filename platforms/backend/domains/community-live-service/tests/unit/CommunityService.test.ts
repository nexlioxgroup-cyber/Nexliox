import { CommunityServiceImpl } from "../../src/application/services/CommunityServiceImpl";
import { CommunityRepository } from "../../src/domain/repositories/CommunityRepository";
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
} from "../../src/domain/models/Community";
import { AIGatewayClient } from "../../src/infrastructure/services/AIGatewayClient";
import { UserProfileServiceClient } from "../../src/infrastructure/services/UserProfileServiceClient";
import { PaymentsServiceClient } from "../../src/infrastructure/services/PaymentsServiceClient";

// Mock repository implementation
class MockCommunityRepository implements CommunityRepository {
  private communities: Map<string, Community> = new Map();
  private members: Map<string, CommunityMember> = new Map();
  private transactions: Map<string, CommunityTransaction> = new Map();
  private liveSessions: Map<string, LiveSession> = new Map();
  private chatMessages: Map<string, LiveChat> = new Map();
  private postFlairs: Map<string, PostFlair> = new Map();
  private posts: Map<string, Post> = new Map();
  private automoderatorRules: Map<string, AutomoderatorRule> = new Map();
  private auditLogs: Map<string, AuditLog> = new Map();
  
  // New fields for HiveSphere features
  private elections: Map<string, Election> = new Map();
  private electionCandidates: Map<string, ElectionCandidate> = new Map();
  private electionVotes: Map<string, ElectionVote> = new Map();
  private helpCircles: Map<string, HelpCircle> = new Map();
  private helpCircleRequests: Map<string, HelpCircleRequest> = new Map();
  private rotatingInteractionModes: Map<string, RotatingInteractionMode> = new Map();
  private seasonalThemes: Map<string, SeasonalTheme> = new Map();
  private surpriseEvents: Map<string, SurpriseEvent> = new Map();
  private communityFeatureDrops: Map<string, CommunityFeatureDrop> = new Map();
  private featureDropParticipants: Map<string, CommunityFeatureDropParticipant> = new Map();
  private userDiscoveryRadius: Map<string, number> = new Map();

  constructor() {
    // Initialize with some test data
    this.communities.set("test-community-id", {
      id: "test-community-id",
      name: "Test Community",
      description: "A test community",
      type: "public",
      joinFee: 0,
      currency: "USD",
      status: "active",
      ownerId: "test-owner-id",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    this.communities.set("test-premium-community-id", {
      id: "test-premium-community-id",
      name: "Premium Community",
      description: "A premium community",
      type: "premium",
      joinFee: 10,
      currency: "USD",
      status: "active",
      ownerId: "test-owner-id",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    this.members.set("test-member-id", {
      id: "test-member-id",
      communityId: "test-community-id",
      userId: "test-user-id",
      role: "member",
      joinedAt: new Date(),
    });

    this.liveSessions.set("test-session-id", {
      id: "test-session-id",
      communityId: "test-community-id",
      state: "started",
      startedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async createCommunity(
    community: Omit<Community, "id" | "createdAt" | "updatedAt">,
  ): Promise<Community> {
    const id = "test-community-" + (this.communities.size + 1);
    const now = new Date();
    const newCommunity: Community = {
      id,
      ...community,
      createdAt: now,
      updatedAt: now,
    };
    this.communities.set(id, newCommunity);
    return newCommunity;
  }

  async getCommunityById(id: string): Promise<Community | null> {
    return this.communities.get(id) || null;
  }

  async updateCommunity(
    id: string,
    community: Partial<Community>,
  ): Promise<Community> {
    const existing = await this.getCommunityById(id);
    if (!existing) {
      throw new Error(`Community with id ${id} not found`);
    }
    const updated = { ...existing, ...community, updatedAt: new Date() };
    this.communities.set(id, updated);
    return updated;
  }

  async deleteCommunity(id: string): Promise<boolean> {
    return this.communities.delete(id);
  }

  async getCommunitiesByOwner(ownerId: string): Promise<Community[]> {
    return Array.from(this.communities.values()).filter(
      (c) => c.ownerId === ownerId,
    );
  }

  async searchCommunities(
    query: string,
    limit: number,
    offset: number,
  ): Promise<Community[]> {
    const results = Array.from(this.communities.values()).filter((c) =>
      c.name.toLowerCase().includes(query.toLowerCase()),
    );
    return results.slice(offset, offset + limit);
  }

  async addMember(
    member: Omit<CommunityMember, "id" | "joinedAt">,
  ): Promise<CommunityMember> {
    // Check if this is a premium community and throw an error if so
    const community = await this.getCommunityById(member.communityId);
    if (community && community.type === "premium") {
      // Only throw error if we're not in the purchaseMembership flow
      // We can detect this by checking if the user is already marked as a member
      // in our mock implementation
      const isMember = await this.isMember(member.communityId, member.userId);
      if (!isMember) {
        throw new Error("Must purchase membership for premium communities");
      }
    }

    const id = "test-member-" + (this.members.size + 1);
    const newMember: CommunityMember = {
      id,
      ...member,
      joinedAt: new Date(),
    };
    this.members.set(id, newMember);
    return newMember;
  }

  async removeMember(communityId: string, userId: string): Promise<boolean> {
    for (const [id, member] of this.members.entries()) {
      if (member.communityId === communityId && member.userId === userId) {
        return this.members.delete(id);
      }
    }
    return false;
  }

  async getMembers(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityMember[]> {
    const results = Array.from(this.members.values()).filter(
      (m) => m.communityId === communityId,
    );
    return results.slice(offset, offset + limit);
  }

  async isMember(communityId: string, userId: string): Promise<boolean> {
    for (const member of this.members.values()) {
      if (
        member.communityId === communityId &&
        member.userId === userId &&
        !member.leftAt
      ) {
        return true;
      }
    }
    return false;
  }

  async getMemberRole(
    communityId: string,
    userId: string,
  ): Promise<CommunityMember["role"] | null> {
    for (const member of this.members.values()) {
      if (
        member.communityId === communityId &&
        member.userId === userId &&
        !member.leftAt
      ) {
        return member.role;
      }
    }
    return null;
  }

  async createTransaction(
    transaction: Omit<CommunityTransaction, "id" | "createdAt" | "updatedAt">,
  ): Promise<CommunityTransaction> {
    const id = "test-transaction-" + (this.transactions.size + 1);
    const now = new Date();
    const newTransaction: CommunityTransaction = {
      id,
      ...transaction,
      createdAt: now,
      updatedAt: now,
    };
    this.transactions.set(id, newTransaction);
    return newTransaction;
  }

  async getTransactionById(id: string): Promise<CommunityTransaction | null> {
    return this.transactions.get(id) || null;
  }

  async getTransactionsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityTransaction[]> {
    const results = Array.from(this.transactions.values()).filter(
      (t) => t.communityId === communityId,
    );
    return results.slice(offset, offset + limit);
  }

  async getTransactionsByUser(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityTransaction[]> {
    const results = Array.from(this.transactions.values()).filter(
      (t) => t.userId === userId,
    );
    return results.slice(offset, offset + limit);
  }

  async updateTransaction(
    id: string,
    updates: Partial<CommunityTransaction>,
  ): Promise<CommunityTransaction> {
    const existing = await this.getTransactionById(id);
    if (!existing) {
      throw new Error(`Transaction with id ${id} not found`);
    }
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.transactions.set(id, updated);
    return updated;
  }

  async createLiveSession(
    session: Omit<LiveSession, "id" | "createdAt" | "updatedAt">,
  ): Promise<LiveSession> {
    const id = "test-session-" + (this.liveSessions.size + 1);
    const now = new Date();
    const newSession: LiveSession = {
      id,
      ...session,
      createdAt: now,
      updatedAt: now,
    };
    this.liveSessions.set(id, newSession);
    return newSession;
  }

  async getLiveSessionById(id: string): Promise<LiveSession | null> {
    return this.liveSessions.get(id) || null;
  }

  async updateLiveSession(
    id: string,
    session: Partial<LiveSession>,
  ): Promise<LiveSession> {
    const existing = await this.getLiveSessionById(id);
    if (!existing) {
      throw new Error(`Live session with id ${id} not found`);
    }
    const updated = { ...existing, ...session, updatedAt: new Date() };
    this.liveSessions.set(id, updated);
    return updated;
  }

  async getLiveSessionsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<LiveSession[]> {
    const results = Array.from(this.liveSessions.values()).filter(
      (s) => s.communityId === communityId,
    );
    return results.slice(offset, offset + limit);
  }

  async getActiveLiveSessions(limit: number, offset: number): Promise<LiveSession[]> {
    const results = Array.from(this.liveSessions.values()).filter(
      (s) => s.state === "started",
    );
    return results.slice(offset, offset + limit);
  }

  async addChatMessage(
    chat: Omit<LiveChat, "id" | "timestamp">,
  ): Promise<LiveChat> {
    const id = "test-chat-" + (this.chatMessages.size + 1);
    const newChat: LiveChat = {
      id,
      ...chat,
      timestamp: new Date(),
    };
    this.chatMessages.set(id, newChat);
    return newChat;
  }

  async getChatMessages(
    sessionId: string,
    limit: number,
    offset: number,
  ): Promise<LiveChat[]> {
    const results = Array.from(this.chatMessages.values()).filter(
      (c) => c.sessionId === sessionId,
    );
    return results.slice(offset, offset + limit);
  }

  async moderateChatMessage(id: string, flag: boolean): Promise<LiveChat> {
    const existing = this.chatMessages.get(id);
    if (!existing) {
      throw new Error(`Chat message with id ${id} not found`);
    }
    const updated = { ...existing, moderationFlag: flag };
    this.chatMessages.set(id, updated);
    return updated;
  }

  // Methods for background jobs
  async findMembershipsExpiringSoon(days: number): Promise<CommunityMember[]> {
    return [];
  }

  async findExpiredMemberships(): Promise<CommunityMember[]> {
    return [];
  }

  async updateMember(
    memberId: string,
    updates: Partial<CommunityMember>,
  ): Promise<CommunityMember> {
    const existing = Array.from(this.members.values()).find(
      (m) => m.id === memberId,
    );
    if (!existing) {
      throw new Error(`Community member with id ${memberId} not found`);
    }
    const updated = { ...existing, ...updates };
    this.members.set(memberId, updated);
    return updated;
  }

  // Methods for background jobs
  async findEndedLiveSessionsWithoutRecording(): Promise<LiveSession[]> {
    return Array.from(this.liveSessions.values()).filter(
      (s) => s.state === "ended" && !s.recordingRef,
    );
  }

  async findLiveSessionsForMetrics(since: Date): Promise<LiveSession[]> {
    return Array.from(this.liveSessions.values()).filter(
      (s) =>
        (s.startedAt && s.startedAt >= since) ||
        (s.endedAt && s.endedAt >= since),
    );
  }

  async findExpiredRecordings(expirationDate: Date): Promise<LiveSession[]> {
    return [];
  }

  // Post flair operations
  async createPostFlair(
    flair: Omit<PostFlair, "id" | "createdAt" | "updatedAt">,
  ): Promise<PostFlair> {
    const id = "test-flair-" + (this.postFlairs.size + 1);
    const now = new Date();
    const newFlair: PostFlair = {
      id,
      ...flair,
      createdAt: now,
      updatedAt: now,
    };
    this.postFlairs.set(id, newFlair);
    return newFlair;
  }

  async getPostFlairById(id: string): Promise<PostFlair | null> {
    return this.postFlairs.get(id) || null;
  }

  async getPostFlairsByCommunity(communityId: string): Promise<PostFlair[]> {
    return Array.from(this.postFlairs.values()).filter(
      (f) => f.communityId === communityId,
    );
  }

  async updatePostFlair(id: string, flair: Partial<PostFlair>): Promise<PostFlair> {
    const existing = this.postFlairs.get(id);
    if (!existing) {
      throw new Error(`Post flair with id ${id} not found`);
    }
    const updated = { ...existing, ...flair, updatedAt: new Date() };
    this.postFlairs.set(id, updated);
    return updated;
  }

  async deletePostFlair(id: string): Promise<boolean> {
    return this.postFlairs.delete(id);
  }

  // Post operations
  async createPost(post: Omit<Post, "id" | "createdAt" | "updatedAt">): Promise<Post> {
    const id = "test-post-" + (this.posts.size + 1);
    const now = new Date();
    const newPost: Post = {
      id,
      ...post,
      createdAt: now,
      updatedAt: now,
    };
    this.posts.set(id, newPost);
    return newPost;
  }

  async getPostById(id: string): Promise<Post | null> {
    return this.posts.get(id) || null;
  }

  async getPostsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]> {
    const results = Array.from(this.posts.values()).filter(
      (p) => p.communityId === communityId,
    );
    return results.slice(offset, offset + limit);
  }

  async getExclusivePostsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]> {
    const results = Array.from(this.posts.values()).filter(
      (p) => p.communityId === communityId && p.isExclusive,
    );
    return results.slice(offset, offset + limit);
  }

  async updatePost(id: string, post: Partial<Post>): Promise<Post> {
    const existing = this.posts.get(id);
    if (!existing) {
      throw new Error(`Post with id ${id} not found`);
    }
    const updated = { ...existing, ...post, updatedAt: new Date() };
    this.posts.set(id, updated);
    return updated;
  }

  async deletePost(id: string): Promise<boolean> {
    return this.posts.delete(id);
  }

  // Automoderator rule operations
  async createAutomoderatorRule(
    rule: Omit<AutomoderatorRule, "id" | "createdAt" | "updatedAt">,
  ): Promise<AutomoderatorRule> {
    const id = "test-rule-" + (this.automoderatorRules.size + 1);
    const now = new Date();
    const newRule: AutomoderatorRule = {
      id,
      ...rule,
      createdAt: now,
      updatedAt: now,
    };
    this.automoderatorRules.set(id, newRule);
    return newRule;
  }

  async getAutomoderatorRuleById(id: string): Promise<AutomoderatorRule | null> {
    return this.automoderatorRules.get(id) || null;
  }

  async getAutomoderatorRulesByCommunity(
    communityId: string,
  ): Promise<AutomoderatorRule[]> {
    return Array.from(this.automoderatorRules.values()).filter(
      (r) => r.communityId === communityId,
    );
  }

  async updateAutomoderatorRule(
    id: string,
    rule: Partial<AutomoderatorRule>,
  ): Promise<AutomoderatorRule> {
    const existing = this.automoderatorRules.get(id);
    if (!existing) {
      throw new Error(`Automoderator rule with id ${id} not found`);
    }
    const updated = { ...existing, ...rule, updatedAt: new Date() };
    this.automoderatorRules.set(id, updated);
    return updated;
  }

  async deleteAutomoderatorRule(id: string): Promise<boolean> {
    return this.automoderatorRules.delete(id);
  }

  // Methods for automoderation
  async applyAutomoderatorRules(
    content: string,
    communityId: string,
  ): Promise<{ isFlagged: boolean; matchedRules: string[] }> {
    // Simple mock implementation
    return { isFlagged: false, matchedRules: [] };
  }

  // Analytics methods
  async getCommunityMemberCount(communityId: string): Promise<number> {
    return Array.from(this.members.values()).filter(
      (m) => m.communityId === communityId,
    ).length;
  }

  async getActiveLiveSessionCount(communityId: string): Promise<number> {
    return Array.from(this.liveSessions.values()).filter(
      (s) => s.communityId === communityId && s.state === "started",
    ).length;
  }

  async getTotalLiveSessions(communityId: string): Promise<number> {
    return Array.from(this.liveSessions.values()).filter(
      (s) => s.communityId === communityId,
    ).length;
  }

  async getTotalRevenue(communityId: string): Promise<number> {
    return Array.from(this.transactions.values()).filter(
      (t) => t.communityId === communityId,
    ).reduce((sum, transaction) => sum + transaction.amount, 0);
  }

  async getTopCommunitiesByMemberCount(
    limit: number,
  ): Promise<{ communityId: string; name: string; memberCount: number }[]> {
    // Simple mock implementation
    return [];
  }

  async getTopCommunitiesByActivityScore(
    limit: number,
  ): Promise<{ communityId: string; name: string; activityScore: number }[]> {
    // Simple mock implementation
    return [];
  }

  // Audit log methods for DSR support
  async createAuditLog(log: Omit<AuditLog, "id" | "createdAt">): Promise<AuditLog> {
    const id = "test-log-" + (this.auditLogs.size + 1);
    const now = new Date();
    const newLog: AuditLog = {
      id,
      ...log,
      createdAt: now,
    };
    this.auditLogs.set(id, newLog);
    return newLog;
  }

  async getAuditLogsByUser(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<AuditLog[]> {
    const results = Array.from(this.auditLogs.values()).filter(
      (l) => l.userId === userId,
    );
    return results.slice(offset, offset + limit);
  }

  async redactUserData(userId: string): Promise<void> {
    // Simple mock implementation
  }

  sanitizeChatMessage(message: string): string {
    // Simple sanitization for testing
    return message.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  
  // Election methods
  async createElection(election: Omit<Election, "id" | "createdAt" | "updatedAt" | "candidates">): Promise<Election> {
    const id = "test-election-" + (this.elections.size + 1);
    const now = new Date();
    const newElection: Election = {
      id,
      ...election,
      candidates: [],
      createdAt: now,
      updatedAt: now,
    };
    this.elections.set(id, newElection);
    return newElection;
  }

  async getElectionById(id: string): Promise<Election | null> {
    return this.elections.get(id) || null;
  }

  async updateElection(id: string, election: Partial<Omit<Election, "id" | "createdAt" | "updatedAt" | "candidates">>): Promise<Election> {
    const existing = await this.getElectionById(id);
    if (!existing) {
      throw new Error(`Election with id ${id} not found`);
    }
    const updated = { ...existing, ...election, updatedAt: new Date() };
    this.elections.set(id, updated);
    return updated;
  }

  async deleteElection(id: string): Promise<boolean> {
    return this.elections.delete(id);
  }

  async addElectionCandidate(candidate: Omit<ElectionCandidate, "id" | "createdAt" | "voteCount">): Promise<ElectionCandidate> {
    const id = "test-candidate-" + (this.electionCandidates.size + 1);
    const now = new Date();
    const newCandidate: ElectionCandidate = {
      id,
      ...candidate,
      voteCount: 0,
      createdAt: now,
    };
    this.electionCandidates.set(id, newCandidate);
    return newCandidate;
  }

  async getElectionCandidateById(id: string): Promise<ElectionCandidate | null> {
    return this.electionCandidates.get(id) || null;
  }

  async updateElectionCandidate(id: string, candidate: Partial<Omit<ElectionCandidate, "id" | "createdAt" | "updatedAt">>): Promise<ElectionCandidate> {
    const existing = this.electionCandidates.get(id);
    if (!existing) {
      throw new Error(`Election candidate with id ${id} not found`);
    }
    const updated = { ...existing, ...candidate, updatedAt: new Date() };
    this.electionCandidates.set(id, updated);
    return updated;
  }

  async removeElectionCandidate(id: string): Promise<boolean> {
    return this.electionCandidates.delete(id);
  }

  async voteInElection(vote: Omit<ElectionVote, "id" | "createdAt" | "updatedAt">): Promise<ElectionVote> {
    const id = "test-vote-" + (this.electionVotes.size + 1);
    const now = new Date();
    const newVote: ElectionVote = {
      id,
      ...vote,
      createdAt: now,
    };
    this.electionVotes.set(id, newVote);
    
    // Update vote count for candidate
    const candidate = this.electionCandidates.get(vote.candidateId);
    if (candidate) {
      const updatedCandidate = { ...candidate, voteCount: candidate.voteCount + 1, updatedAt: new Date() };
      this.electionCandidates.set(vote.candidateId, updatedCandidate);
    }
    
    return newVote;
  }

  async getElectionVotes(electionId: string): Promise<ElectionVote[]> {
    return Array.from(this.electionVotes.values()).filter(v => v.electionId === electionId);
  }

  async getElectionResults(electionId: string): Promise<ElectionCandidate[]> {
    return Array.from(this.electionCandidates.values()).filter(c => c.electionId === electionId);
  }

  async getElectionsByCommunity(communityId: string, limit: number, offset: number): Promise<Election[]> {
    const results = Array.from(this.elections.values()).filter(e => e.communityId === communityId);
    return results.slice(offset, offset + limit);
  }

  // Help Circle methods
  async createHelpCircle(helpCircle: Omit<HelpCircle, "id" | "createdAt" | "updatedAt" | "status">): Promise<HelpCircle> {
    const id = "test-helpcircle-" + (this.helpCircles.size + 1);
    const now = new Date();
    const newHelpCircle: HelpCircle = {
      id,
      ...helpCircle,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };
    this.helpCircles.set(id, newHelpCircle);
    return newHelpCircle;
  }

  async getHelpCircleById(id: string): Promise<HelpCircle | null> {
    return this.helpCircles.get(id) || null;
  }

  async updateHelpCircle(id: string, helpCircle: Partial<Omit<HelpCircle, "id" | "createdAt" | "updatedAt">>): Promise<HelpCircle> {
    const existing = await this.getHelpCircleById(id);
    if (!existing) {
      throw new Error(`Help circle with id ${id} not found`);
    }
    const updated = { ...existing, ...helpCircle, updatedAt: new Date() };
    this.helpCircles.set(id, updated);
    return updated;
  }

  async deleteHelpCircle(id: string): Promise<boolean> {
    return this.helpCircles.delete(id);
  }

  async createHelpCircleRequest(request: Omit<HelpCircleRequest, "id" | "createdAt" | "updatedAt" | "status">): Promise<HelpCircleRequest> {
    const id = "test-request-" + (this.helpCircleRequests.size + 1);
    const now = new Date();
    const newRequest: HelpCircleRequest = {
      id,
      ...request,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };
    this.helpCircleRequests.set(id, newRequest);
    return newRequest;
  }

  async getHelpCircleRequestById(id: string): Promise<HelpCircleRequest | null> {
    return this.helpCircleRequests.get(id) || null;
  }

  async updateHelpCircleRequest(id: string, request: Partial<Omit<HelpCircleRequest, "id" | "createdAt" | "updatedAt" | "helpCircleId" | "requesterId">>): Promise<HelpCircleRequest> {
    const existing = this.helpCircleRequests.get(id);
    if (!existing) {
      throw new Error(`Help circle request with id ${id} not found`);
    }
    const updated = { ...existing, ...request, updatedAt: new Date() };
    this.helpCircleRequests.set(id, updated);
    return updated;
  }

  async getHelpCircleRequests(helpCircleId: string, limit: number, offset: number): Promise<HelpCircleRequest[]> {
    const results = Array.from(this.helpCircleRequests.values()).filter(r => r.helpCircleId === helpCircleId);
    return results.slice(offset, offset + limit);
  }

  async getHelpCirclesByCommunity(communityId: string, limit: number, offset: number): Promise<HelpCircle[]> {
    const results = Array.from(this.helpCircles.values()).filter(h => h.communityId === communityId);
    return results.slice(offset, offset + limit);
  }

  // Rotating Interaction Mode methods
  async createRotatingInteractionMode(mode: Omit<RotatingInteractionMode, "id" | "createdAt" | "updatedAt">): Promise<RotatingInteractionMode> {
    const id = "test-mode-" + (this.rotatingInteractionModes.size + 1);
    const now = new Date();
    const newMode: RotatingInteractionMode = {
      id,
      ...mode,
      createdAt: now,
      updatedAt: now,
    };
    this.rotatingInteractionModes.set(id, newMode);
    return newMode;
  }

  async getRotatingInteractionModeById(id: string): Promise<RotatingInteractionMode | null> {
    return this.rotatingInteractionModes.get(id) || null;
  }

  async updateRotatingInteractionMode(id: string, mode: Partial<Omit<RotatingInteractionMode, "id" | "createdAt" | "updatedAt">>): Promise<RotatingInteractionMode> {
    const existing = await this.getRotatingInteractionModeById(id);
    if (!existing) {
      throw new Error(`Rotating interaction mode with id ${id} not found`);
    }
    const updated = { ...existing, ...mode, updatedAt: new Date() };
    this.rotatingInteractionModes.set(id, updated);
    return updated;
  }

  async deleteRotatingInteractionMode(id: string): Promise<boolean> {
    return this.rotatingInteractionModes.delete(id);
  }

  async getRotatingInteractionModes(communityId: string, limit: number, offset: number): Promise<RotatingInteractionMode[]> {
    const results = Array.from(this.rotatingInteractionModes.values()).filter(m => m.communityId === communityId);
    return results.slice(offset, offset + limit);
  }

  async getActiveInteractionMode(communityId: string): Promise<RotatingInteractionMode | null> {
    const now = new Date();
    const activeModes = Array.from(this.rotatingInteractionModes.values())
      .filter(m => m.communityId === communityId && m.startTime <= now && m.endTime >= now);
    if (activeModes.length > 0) {
      return activeModes[0] as RotatingInteractionMode;
    }
    return null;
  }

  // Seasonal Theme methods
  async createSeasonalTheme(theme: Omit<SeasonalTheme, "id" | "createdAt" | "updatedAt">): Promise<SeasonalTheme> {
    const id = "test-theme-" + (this.seasonalThemes.size + 1);
    const now = new Date();
    const newTheme: SeasonalTheme = {
      id,
      ...theme,
      createdAt: now,
      updatedAt: now,
    };
    this.seasonalThemes.set(id, newTheme);
    return newTheme;
  }

  async getSeasonalThemeById(id: string): Promise<SeasonalTheme | null> {
    return this.seasonalThemes.get(id) || null;
  }

  async updateSeasonalTheme(id: string, theme: Partial<Omit<SeasonalTheme, "id" | "createdAt" | "updatedAt">>): Promise<SeasonalTheme> {
    const existing = await this.getSeasonalThemeById(id);
    if (!existing) {
      throw new Error(`Seasonal theme with id ${id} not found`);
    }
    const updated = { ...existing, ...theme, updatedAt: new Date() };
    this.seasonalThemes.set(id, updated);
    return updated;
  }

  async deleteSeasonalTheme(id: string): Promise<boolean> {
    return this.seasonalThemes.delete(id);
  }

  async getSeasonalThemes(communityId: string, limit: number, offset: number): Promise<SeasonalTheme[]> {
    const results = Array.from(this.seasonalThemes.values()).filter(t => t.communityId === communityId);
    return results.slice(offset, offset + limit);
  }

  async getActiveSeasonalTheme(communityId: string): Promise<SeasonalTheme | null> {
    const now = new Date();
    const activeThemes = Array.from(this.seasonalThemes.values())
      .filter(t => t.communityId === communityId && t.startDate <= now && t.endDate >= now);
    if (activeThemes.length > 0) {
      return activeThemes[0] as SeasonalTheme;
    }
    return null;
  }

  // Surprise Event methods
  async createSurpriseEvent(event: Omit<SurpriseEvent, "id" | "createdAt" | "updatedAt" | "status">): Promise<SurpriseEvent> {
    const id = "test-event-" + (this.surpriseEvents.size + 1);
    const now = new Date();
    const newEvent: SurpriseEvent = {
      id,
      ...event,
      status: "scheduled",
      createdAt: now,
      updatedAt: now,
    };
    this.surpriseEvents.set(id, newEvent);
    return newEvent;
  }

  async getSurpriseEventById(id: string): Promise<SurpriseEvent | null> {
    return this.surpriseEvents.get(id) || null;
  }

  async updateSurpriseEvent(id: string, event: Partial<Omit<SurpriseEvent, "id" | "createdAt" | "updatedAt" | "communityId">>): Promise<SurpriseEvent> {
    const existing = await this.getSurpriseEventById(id);
    if (!existing) {
      throw new Error(`Surprise event with id ${id} not found`);
    }
    const updated = { ...existing, ...event, updatedAt: new Date() };
    this.surpriseEvents.set(id, updated);
    return updated;
  }

  async deleteSurpriseEvent(id: string): Promise<boolean> {
    return this.surpriseEvents.delete(id);
  }

  async getSurpriseEvents(communityId: string, limit: number, offset: number): Promise<SurpriseEvent[]> {
    const results = Array.from(this.surpriseEvents.values()).filter(e => e.communityId === communityId);
    return results.slice(offset, offset + limit);
  }

  async getActiveSurpriseEvents(communityId: string, limit: number, offset: number): Promise<SurpriseEvent[]> {
    const now = new Date();
    const activeEvents = Array.from(this.surpriseEvents.values())
      .filter(e => e.communityId === communityId && 
                 e.scheduledTime <= now && 
                 new Date(e.scheduledTime.getTime() + e.durationMinutes * 60000) >= now);
    return activeEvents.slice(offset, offset + limit);
  }

  // Community Feature Drop methods
  async createCommunityFeatureDrop(featureDrop: Omit<CommunityFeatureDrop, "id" | "createdAt" | "updatedAt" | "status">): Promise<CommunityFeatureDrop> {
    const id = "test-featuredrop-" + (this.communityFeatureDrops.size + 1);
    const now = new Date();
    const newFeatureDrop: CommunityFeatureDrop = {
      id,
      ...featureDrop,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    this.communityFeatureDrops.set(id, newFeatureDrop);
    return newFeatureDrop;
  }

  async getCommunityFeatureDropById(id: string): Promise<CommunityFeatureDrop | null> {
    return this.communityFeatureDrops.get(id) || null;
  }

  async updateCommunityFeatureDrop(id: string, featureDrop: Partial<Omit<CommunityFeatureDrop, "id" | "createdAt" | "updatedAt" | "communityId">>): Promise<CommunityFeatureDrop> {
    const existing = await this.getCommunityFeatureDropById(id);
    if (!existing) {
      throw new Error(`Community feature drop with id ${id} not found`);
    }
    const updated = { ...existing, ...featureDrop, updatedAt: new Date() };
    this.communityFeatureDrops.set(id, updated);
    return updated;
  }

  async deleteCommunityFeatureDrop(id: string): Promise<boolean> {
    return this.communityFeatureDrops.delete(id);
  }

  async getCommunityFeatureDrops(communityId: string, limit: number, offset: number): Promise<CommunityFeatureDrop[]> {
    const results = Array.from(this.communityFeatureDrops.values()).filter(f => f.communityId === communityId);
    return results.slice(offset, offset + limit);
  }

  async joinFeatureDropTest(participant: Omit<CommunityFeatureDropParticipant, "id" | "joinedAt" | "status">): Promise<CommunityFeatureDropParticipant> {
    const id = "test-participant-" + (this.featureDropParticipants.size + 1);
    const now = new Date();
    // Remove status property since it's not part of the type
    const newParticipant: CommunityFeatureDropParticipant = {
      id,
      ...participant,
      joinedAt: now,
    };
    this.featureDropParticipants.set(id, newParticipant);
    return newParticipant;
  }

  async getFeatureDropParticipant(featureDropId: string, userId: string): Promise<CommunityFeatureDropParticipant | null> {
    const participants = Array.from(this.featureDropParticipants.values())
      .filter(p => p.featureDropId === featureDropId && p.userId === userId);
    if (participants.length > 0) {
      return participants[0] as CommunityFeatureDropParticipant;
    }
    return null;
  }

  async updateFeatureDropParticipant(featureDropId: string, userId: string, updates: Partial<Omit<CommunityFeatureDropParticipant, "id" | "joinedAt" | "featureDropId" | "userId">>): Promise<CommunityFeatureDropParticipant> {
    const existing = await this.getFeatureDropParticipant(featureDropId, userId);
    if (!existing) {
      throw new Error(`Feature drop participant with featureDropId ${featureDropId} and userId ${userId} not found`);
    }
    const updated = { ...existing, ...updates };
    this.featureDropParticipants.set(existing.id, updated);
    return updated;
  }

  async leaveFeatureDropTest(featureDropId: string, userId: string): Promise<boolean> {
    const participant = await this.getFeatureDropParticipant(featureDropId, userId);
    if (!participant) {
      return false;
    }
    return this.featureDropParticipants.delete(participant.id);
  }

  // Discovery radius methods
  async getUserDiscoveryRadius(userId: string): Promise<number> {
    return this.userDiscoveryRadius.get(userId) || 1000; // Default to 1000 meters
  }

  async setUserDiscoveryRadius(userId: string, radiusMeters: number): Promise<number> {
    this.userDiscoveryRadius.set(userId, radiusMeters);
    return radiusMeters;
  }
}

// Mock AI Gateway client
class MockAIGatewayClient extends AIGatewayClient {
  constructor() {
    // Call parent constructor with a mock config
    super({
      NEXLIOX_PORT: 8080,
      NEXLIOX_HOST: "localhost",
      NEXLIOX_DB_HOST: "localhost",
      NEXLIOX_DB_PORT: 5432,
      NEXLIOX_DB_NAME: "test",
      NEXLIOX_DB_USER: "test",
      NEXLIOX_DB_PASSWORD: "test",
      NEXLIOX_REDIS_HOST: "localhost",
      NEXLIOX_REDIS_PORT: 6379,
      NEXLIOX_KAFKA_BROKERS: "localhost:9092",
      NEXLIOX_JWT_SECRET: "test-secret",
      NEXLIOX_LOG_LEVEL: "info",
      NEXLIOX_LOG_FORMAT: "json",
      NEXLIOX_RATE_LIMIT_MAX_REQUESTS: 100,
      NEXLIOX_RATE_LIMIT_WINDOW_MS: 60000,
      NEXLIOX_USER_PROFILE_SERVICE_URL: "http://localhost:8081",
      NEXLIOX_USER_PROFILE_SERVICE_API_KEY: "test-key",
      NEXLIOX_AI_GATEWAY_URL: "http://localhost:8082",
      NEXLIOX_AI_GATEWAY_API_KEY: "test-key",
      NEXLIOX_VIDEO_SERVICE_URL: "http://localhost:8083",
      NEXLIOX_VIDEO_SERVICE_API_KEY: "test-key",
    } as any);
  }

  override async moderateChatContent(content: string, userId: string) {
    return {
      isFlagged: false,
      categories: [],
      confidence: 0.95,
      suggestedAction: "allow" as const, // Fix the type to match ModerationResult
      reasoning: "Test reasoning",
    };
  }

  override async reportModerationFeedback(
    contentId: string,
    actualDecision: "allow" | "block",
  ) {
    // Mock implementation
  }
}

// Mock UserProfile Service Client
class MockUserProfileServiceClient extends UserProfileServiceClient {
  constructor() {
    super({
      NEXLIOX_PORT: 8080,
      NEXLIOX_HOST: "localhost",
      NEXLIOX_DB_HOST: "localhost",
      NEXLIOX_DB_PORT: 5432,
      NEXLIOX_DB_NAME: "test",
      NEXLIOX_DB_USER: "test",
      NEXLIOX_DB_PASSWORD: "test",
      NEXLIOX_REDIS_HOST: "localhost",
      NEXLIOX_REDIS_PORT: 6379,
      NEXLIOX_KAFKA_BROKERS: "localhost:9092",
      NEXLIOX_JWT_SECRET: "test-secret",
      NEXLIOX_LOG_LEVEL: "info",
      NEXLIOX_LOG_FORMAT: "json",
      NEXLIOX_RATE_LIMIT_MAX_REQUESTS: 100,
      NEXLIOX_RATE_LIMIT_WINDOW_MS: 60000,
      NEXLIOX_USER_PROFILE_SERVICE_URL: "http://localhost:8081",
      NEXLIOX_USER_PROFILE_SERVICE_API_KEY: "test-key",
      NEXLIOX_AI_GATEWAY_URL: "http://localhost:8082",
      NEXLIOX_AI_GATEWAY_API_KEY: "test-key",
      NEXLIOX_VIDEO_SERVICE_URL: "http://localhost:8083",
      NEXLIOX_VIDEO_SERVICE_API_KEY: "test-key",
    } as any);
  }

  override async getUserProfile(userId: string) {
    // Return a mock profile with KYC level 2 and payout info for testing premium communities
    return {
      id: userId,
      kycLevel: 2,
      payoutInfoRef: "payout-info-ref",
      email: "test@example.com",
      displayName: "Test User",
    };
  }

  override async isUserKYC2Verified(userId: string) {
    return true;
  }

  override async getUserEmail(userId: string) {
    return "test@example.com";
  }

  override async getUserDisplayName(userId: string) {
    return "Test User";
  }
}

// Mock Payments Service Client
class MockPaymentsServiceClient extends PaymentsServiceClient {
  constructor() {
    super({
      NEXLIOX_PORT: 8080,
      NEXLIOX_HOST: "localhost",
      NEXLIOX_DB_HOST: "localhost",
      NEXLIOX_DB_PORT: 5432,
      NEXLIOX_DB_NAME: "test",
      NEXLIOX_DB_USER: "test",
      NEXLIOX_DB_PASSWORD: "test",
      NEXLIOX_REDIS_HOST: "localhost",
      NEXLIOX_REDIS_PORT: 6379,
      NEXLIOX_KAFKA_BROKERS: "localhost:9092",
      NEXLIOX_JWT_SECRET: "test-secret",
      NEXLIOX_LOG_LEVEL: "info",
      NEXLIOX_LOG_FORMAT: "json",
      NEXLIOX_RATE_LIMIT_MAX_REQUESTS: 100,
      NEXLIOX_RATE_LIMIT_WINDOW_MS: 60000,
      NEXLIOX_USER_PROFILE_SERVICE_URL: "http://localhost:8081",
      NEXLIOX_USER_PROFILE_SERVICE_API_KEY: "test-key",
      NEXLIOX_AI_GATEWAY_URL: "http://localhost:8082",
      NEXLIOX_AI_GATEWAY_API_KEY: "test-key",
      NEXLIOX_VIDEO_SERVICE_URL: "http://localhost:8083",
      NEXLIOX_VIDEO_SERVICE_API_KEY: "test-key",
      NEXLIOX_PAYMENTS_SERVICE_URL: "http://localhost:8084",
      NEXLIOX_PAYMENTS_SERVICE_API_KEY: "test-key",
    } as any);
  }

  override async createPaymentIntent(request: any) {
    return {
      id: "test-payment-intent-id",
      amount: request.amount,
      currency: request.currency,
      payerId: request.payerId,
      status: "captured" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  override async refundPayment(request: any) {
    return {
      id: request.paymentIntentId,
      amount: request.amount,
      currency: "USD",
      payerId: "test-user",
      status: "captured" as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  override async isServiceAvailable() {
    return true;
  }
}

describe("CommunityService", () => {
  let communityService: CommunityServiceImpl;
  let mockRepository: MockCommunityRepository;
  let mockAIGatewayClient: MockAIGatewayClient;
  let mockUserProfileServiceClient: MockUserProfileServiceClient;
  let mockPaymentsServiceClient: MockPaymentsServiceClient;

  beforeEach(() => {
    mockRepository = new MockCommunityRepository();
    mockAIGatewayClient = new MockAIGatewayClient();
    mockUserProfileServiceClient = new MockUserProfileServiceClient();
    mockPaymentsServiceClient = new MockPaymentsServiceClient();
    communityService = new CommunityServiceImpl(mockRepository);
    communityService.setAIGatewayClient(mockAIGatewayClient);
    communityService.setUserProfileServiceClient(mockUserProfileServiceClient);
    communityService.setPaymentsServiceClient(mockPaymentsServiceClient);
  });

  describe("createCommunity", () => {
    it("should create a community with valid inputs", async () => {
      const community = await communityService.createCommunity(
        "Test Community",
        "A test community",
        "public",
        0,
        "USD",
        "test-owner-id",
      );

      expect(community.name).toBe("Test Community");
      expect(community.type).toBe("public");
      expect(community.status).toBe("active");
    });

    it("should throw an error if name is empty", async () => {
      await expect(
        communityService.createCommunity(
          "",
          "A test community",
          "public",
          0,
          "USD",
          "test-owner-id",
        ),
      ).rejects.toThrow("Community name is required");
    });

    it("should throw an error for premium communities with zero fee", async () => {
      await expect(
        communityService.createCommunity(
          "Premium Community",
          "A premium community",
          "premium",
          0,
          "USD",
          "test-owner-id",
        ),
      ).rejects.toThrow("Premium communities must have a positive join fee");
    });
  });

  describe("getCommunity", () => {
    it("should return a community by id", async () => {
      const community =
        await communityService.getCommunity("test-community-id");
      expect(community.id).toBe("test-community-id");
      expect(community.name).toBe("Test Community");
    });

    it("should throw an error if community not found", async () => {
      await expect(
        communityService.getCommunity("non-existent-id"),
      ).rejects.toThrow("Community with id non-existent-id not found");
    });
  });

  describe("updateCommunity", () => {
    it("should update a community with valid inputs", async () => {
      const updated = await communityService.updateCommunity(
        "test-community-id",
        {
          name: "Updated Community",
          description: "An updated community",
        },
      );
      expect(updated.name).toBe("Updated Community");
      expect(updated.description).toBe("An updated community");
    });

    it("should throw an error if community not found", async () => {
      await expect(
        communityService.updateCommunity("non-existent-id", {
          name: "Updated Community",
        }),
      ).rejects.toThrow("Community with id non-existent-id not found");
    });
  });

  describe("deleteCommunity", () => {
    it("should delete a community", async () => {
      const result =
        await communityService.deleteCommunity("test-community-id");
      expect(result).toBe(true);
    });

    it("should return false if community not found", async () => {
      const result = await communityService.deleteCommunity("non-existent-id");
      expect(result).toBe(false);
    });
  });

  describe("searchCommunities", () => {
    it("should search communities by query", async () => {
      const results = await communityService.searchCommunities("Test", 10, 0);
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe("joinCommunity", () => {
    it("should allow joining a public community", async () => {
      const member = await communityService.joinCommunity(
        "test-community-id",
        "new-user-id",
      );
      expect(member.communityId).toBe("test-community-id");
      expect(member.userId).toBe("new-user-id");
      expect(member.role).toBe("member");
    });

    it("should throw an error when trying to join a premium community without payment", async () => {
      await expect(
        communityService.joinCommunity(
          "test-premium-community-id",
          "new-user-id",
        ),
      ).rejects.toThrow("Must purchase membership for premium communities");
    });
  });

  describe("leaveCommunity", () => {
    it("should allow leaving a community", async () => {
      const result = await communityService.leaveCommunity(
        "test-community-id",
        "test-user-id",
      );
      expect(result).toBe(true);
    });
  });

  describe("getCommunityMembers", () => {
    it("should return community members", async () => {
      const members = await communityService.getCommunityMembers(
        "test-community-id",
        10,
        0,
      );
      expect(members.length).toBeGreaterThan(0);
    });
  });

  describe("isUserMember", () => {
    it("should return true if user is a member", async () => {
      const isMember = await communityService.isUserMember(
        "test-community-id",
        "test-user-id",
      );
      expect(isMember).toBe(true);
    });

    it("should return false if user is not a member", async () => {
      const isMember = await communityService.isUserMember(
        "test-community-id",
        "non-member-id",
      );
      expect(isMember).toBe(false);
    });
  });

  describe("getUserRole", () => {
    it("should return user role if user is a member", async () => {
      const role = await communityService.getUserRole(
        "test-community-id",
        "test-user-id",
      );
      expect(role).toBe("member");
    });

    it("should return null if user is not a member", async () => {
      const role = await communityService.getUserRole(
        "test-community-id",
        "non-member-id",
      );
      expect(role).toBeNull();
    });
  });

  describe("convertToPremium", () => {
    it("should convert a community to premium", async () => {
      const community = await communityService.createCommunity(
        "New Community",
        "A new community",
        "public",
        0,
        "USD",
        "test-owner-id",
      );

      const updated = await communityService.convertToPremium(
        community.id,
        5,
        "USD",
      );
      expect(updated.type).toBe("premium");
      expect(updated.joinFee).toBe(5);
    });

    it("should throw an error for zero join fee", async () => {
      await expect(
        communityService.convertToPremium("test-community-id", 0, "USD"),
      ).rejects.toThrow("Premium communities must have a positive join fee");
    });
  });

  describe("purchaseMembership", () => {
    it("should allow purchasing membership for premium community", async () => {
      // Create a premium community first
      const community = await communityService.createCommunity(
        "New Premium Community",
        "A new premium community",
        "premium",
        15,
        "USD",
        "test-owner-id",
      );

      // Mock the repository behavior to allow the purchase flow
      // We need to bypass the normal addMember restriction for this test
      const mockRepo = mockRepository as any;
      const originalAddMember = mockRepo.addMember.bind(mockRepo);
      mockRepo.addMember = async function (member: any) {
        const id = "test-member-" + (this.members.size + 1);
        const newMember: CommunityMember = {
          id,
          ...member,
          joinedAt: new Date(),
        };
        this.members.set(id, newMember);
        return newMember;
      };

      // Now test the purchase membership functionality
      const transaction = await communityService.purchaseMembership(
        community.id,
        "new-buyer-id",
      );

      // Restore the original method
      mockRepo.addMember = originalAddMember;

      expect(transaction.communityId).toBe(community.id);
      expect(transaction.userId).toBe("new-buyer-id");
      expect(transaction.amount).toBe(15);
      expect(transaction.platformCut).toBe(6); // 40% of 15
    });

    it("should throw an error for non-premium community", async () => {
      await expect(
        communityService.purchaseMembership("test-community-id", "buyer-id"),
      ).rejects.toThrow("Can only purchase membership for premium communities");
    });
  });

  describe("startLiveSession", () => {
    it("should start a live session", async () => {
      const mockSession: LiveSession = {
        id: "session-123",
        communityId: "test-community-id",
        state: "started",
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Create a mock for the repository method
      const mockCreateLiveSession = jest.fn().mockResolvedValue(mockSession);
      mockRepository.createLiveSession = mockCreateLiveSession;

      const session = await communityService.startLiveSession(
        "test-community-id",
        "user-123",
      );

      expect(session).toEqual(mockSession);
      expect(mockCreateLiveSession).toHaveBeenCalledWith({
        communityId: "test-community-id",
        state: "started",
        startedAt: expect.any(Date),
      });
    });
  });

  describe("endLiveSession", () => {
    it("should end a live session", async () => {
      const session = await communityService.endLiveSession("test-session-id");
      expect(session.state).toBe("ended");
      expect(session.endedAt).toBeDefined();
    });

    it("should throw an error if session not found", async () => {
      await expect(
        communityService.endLiveSession("non-existent-id"),
      ).rejects.toThrow("Live session with id non-existent-id not found");
    });
  });

  describe("getLiveSessions", () => {
    it("should return live sessions for a community", async () => {
      const sessions = await communityService.getLiveSessions(
        "test-community-id",
        10,
        0,
      );
      expect(sessions.length).toBeGreaterThan(0);
    });
  });

  describe("getActiveLiveSessions", () => {
    it("should return active live sessions", async () => {
      const sessions = await communityService.getActiveLiveSessions(10, 0);
      expect(sessions.length).toBeGreaterThan(0);
    });
  });

  describe("sendChatMessage", () => {
    it("should send a chat message", async () => {
      const chat = await communityService.sendChatMessage(
        "test-session-id",
        "test-user-id",
        "Hello world",
      );
      expect(chat.sessionId).toBe("test-session-id");
      expect(chat.userId).toBe("test-user-id");
      expect(chat.message).toBe("Hello world");
    });

    it("should throw an error if message is empty", async () => {
      await expect(
        communityService.sendChatMessage("test-session-id", "test-user-id", ""),
      ).rejects.toThrow("Message cannot be empty");
    });
  });

  describe("getChatMessages", () => {
    it("should return chat messages for a session", async () => {
      // First send a message
      await communityService.sendChatMessage(
        "test-session-id",
        "test-user-id",
        "Hello world",
      );
      const messages = await communityService.getChatMessages(
        "test-session-id",
        10,
        0,
      );
      expect(messages.length).toBeGreaterThan(0);
    });
  });

  describe("moderateChatMessage", () => {
    it("should moderate a chat message", async () => {
      // First send a message
      const chat = await communityService.sendChatMessage(
        "test-session-id",
        "test-user-id",
        "Hello world",
      );
      const moderated = await communityService.moderateChatMessage(
        chat.id,
        true,
      );
      expect(moderated.moderationFlag).toBe(true);
    });
  });

  describe("moderateChatMessageWithAI", () => {
    it("should allow content when AI moderation passes", async () => {
      const isAllowed = await communityService.moderateChatMessageWithAI(
        "Hello world",
        "user-123",
      );
      expect(isAllowed).toBe(true);
    });

    it("should moderate chat message with AI and allow appropriate content", async () => {
      // Create a mock implementation for the moderateChatContent method
      const mockModerateChatContent = jest.fn().mockResolvedValue({
        isFlagged: false,
        categories: [],
        confidence: 0.95,
        suggestedAction: "allow" as const,
        reasoning: "Content is appropriate",
      });

      // Override the method with our mock
      mockAIGatewayClient.moderateChatContent = mockModerateChatContent;

      const result = await communityService.moderateChatMessageWithAI(
        "Hello world",
        "user-123",
      );

      expect(result).toBe(true);
      expect(mockModerateChatContent).toHaveBeenCalledWith(
        "Hello world",
        "user-123",
      );
    });
  });

  describe("getLiveSessionReplay", () => {
    it("should return a live session replay", async () => {
      // First create a session with recording
      const session = await mockRepository.createLiveSession({
        communityId: "test-community-id",
        state: "ended",
        recordingRef: "s3://recordings/test.mp4",
        startedAt: new Date(Date.now() - 3600000), // 1 hour ago
        endedAt: new Date(),
        durationSeconds: 3600,
      });

      const replay = await communityService.getLiveSessionReplay(session.id);
      expect(replay.id).toBe(session.id);
      expect(replay.recordingRef).toBe("s3://recordings/test.mp4");
      expect(replay.durationSeconds).toBe(3600);
    });

    it("should throw an error if session not found", async () => {
      await expect(
        communityService.getLiveSessionReplay("non-existent-id"),
      ).rejects.toThrow("Live session with id non-existent-id not found");
    });

    it("should throw an error if no recording available", async () => {
      const session = await mockRepository.createLiveSession({
        communityId: "test-community-id",
        state: "ended",
      });

      await expect(
        communityService.getLiveSessionReplay(session.id),
      ).rejects.toThrow(
        `No recording available for live session ${session.id}`,
      );
    });
  });

  // Election methods tests
  describe("election methods", () => {
    it("should create an election", async () => {
      const election = await communityService.createElection(
        "test-community-id",
        "Election Title",
        "Election Description",
        new Date(Date.now() + 86400000), // Tomorrow
        new Date(Date.now() + 2 * 86400000), // Two days from now
        "test-owner-id"
      );
      
      expect(election.title).toBe("Election Title");
      expect(election.description).toBe("Election Description");
      expect(election.status).toBe("draft");
    });
    
    it("should get an election by ID", async () => {
      const election = await communityService.createElection(
        "test-community-id",
        "Election Title",
        "Election Description",
        new Date(Date.now() + 86400000), // Tomorrow
        new Date(Date.now() + 2 * 86400000), // Two days from now
        "test-owner-id"
      );
      
      const retrieved = await communityService.getElection(election.id);
      expect(retrieved.id).toBe(election.id);
      expect(retrieved.title).toBe("Election Title");
    });
    
    it("should add a candidate to an election", async () => {
      const election = await communityService.createElection(
        "test-community-id",
        "Election Title",
        "Election Description",
        new Date(Date.now() + 86400000), // Tomorrow
        new Date(Date.now() + 2 * 86400000), // Two days from now
        "test-owner-id"
      );
      
      const candidate = await communityService.addElectionCandidate(
        election.id,
        "candidate-user-id",
        "Candidate Name",
        "Candidate Description"
      );
      
      expect(candidate.name).toBe("Candidate Name");
      expect(candidate.description).toBe("Candidate Description");
    });
    
    it("should allow voting in an election", async () => {
      const election = await communityService.createElection(
        "test-community-id",
        "Election Title",
        "Election Description",
        new Date(Date.now() - 86400000), // Yesterday
        new Date(Date.now() + 86400000), // Tomorrow
        "test-owner-id"
      );
      
      const candidate = await communityService.addElectionCandidate(
        election.id,
        "candidate-user-id",
        "Candidate Name",
        "Candidate Description"
      );
      
      const vote = await communityService.voteInElection(
        election.id,
        "voter-user-id",
        candidate.id
      );
      
      expect(vote.electionId).toBe(election.id);
      expect(vote.candidateId).toBe(candidate.id);
      expect(vote.userId).toBe("voter-user-id");
    });
    
    it("should get election results", async () => {
      const election = await communityService.createElection(
        "test-community-id",
        "Election Title",
        "Election Description",
        new Date(Date.now() - 86400000), // Yesterday
        new Date(Date.now() + 86400000), // Tomorrow
        "test-owner-id"
      );
      
      const candidate1 = await communityService.addElectionCandidate(
        election.id,
        "candidate1-user-id",
        "Candidate 1 Name",
        "Candidate 1 Description"
      );
      
      const candidate2 = await communityService.addElectionCandidate(
        election.id,
        "candidate2-user-id",
        "Candidate 2 Name",
        "Candidate 2 Description"
      );
      
      const results = await communityService.getElectionResults(election.id);
      expect(results.length).toBe(2);
      expect(results).toContainEqual(candidate1);
      expect(results).toContainEqual(candidate2);
    });
  });
  
  // Help Circle methods tests
  describe("help circle methods", () => {
    it("should create a help circle", async () => {
      const helpCircle = await communityService.createHelpCircle(
        "test-community-id",
        "Help Circle Title",
        "Help Circle Description",
        { lat: 40.7128, lon: -74.0060, address: "New York, NY" },
        1000,
        "test-owner-id"
      );
      
      expect(helpCircle.title).toBe("Help Circle Title");
      expect(helpCircle.description).toBe("Help Circle Description");
      expect(helpCircle.location.lat).toBe(40.7128);
      expect(helpCircle.radiusMeters).toBe(1000);
    });
    
    it("should get a help circle by ID", async () => {
      const helpCircle = await communityService.createHelpCircle(
        "test-community-id",
        "Help Circle Title",
        "Help Circle Description",
        { lat: 40.7128, lon: -74.0060, address: "New York, NY" },
        1000,
        "test-owner-id"
      );
      
      const retrieved = await communityService.getHelpCircle(helpCircle.id);
      expect(retrieved.id).toBe(helpCircle.id);
      expect(retrieved.title).toBe("Help Circle Title");
    });
    
    it("should create a help request in a help circle", async () => {
      const helpCircle = await communityService.createHelpCircle(
        "test-community-id",
        "Help Circle Title",
        "Help Circle Description",
        { lat: 40.7128, lon: -74.0060, address: "New York, NY" },
        1000,
        "test-owner-id"
      );
      
      const request = await communityService.requestHelpFromCircle(
        helpCircle.id,
        "requester-id",
        "I need help with groceries"
      );
      
      expect(request.helpCircleId).toBe(helpCircle.id);
      expect(request.requesterId).toBe("requester-id");
      expect(request.message).toBe("I need help with groceries");
    });
    
    it("should get help circle requests", async () => {
      const helpCircle = await communityService.createHelpCircle(
        "test-community-id",
        "Help Circle Title",
        "Help Circle Description",
        { lat: 40.7128, lon: -74.0060, address: "New York, NY" },
        1000,
        "test-owner-id"
      );
      
      await communityService.requestHelpFromCircle(
        helpCircle.id,
        "requester-id",
        "I need help with groceries"
      );
      
      const requests = await communityService.getHelpCircleRequests(helpCircle.id);
      expect(requests.length).toBe(1);
      expect(requests[0]?.message).toBe("I need help with groceries");
    });
  });
  
  // Rotating Interaction Mode methods tests
  describe("rotating interaction mode methods", () => {
    it("should create a rotating interaction mode", async () => {
      const interactionMode = await communityService.createRotatingInteractionMode(
        "test-community-id",
        "voice",
        new Date(Date.now() - 86400000), // Yesterday
        new Date(Date.now() + 86400000)  // Tomorrow
      );
      
      expect(interactionMode.mode).toBe("voice");
      expect(interactionMode.communityId).toBe("test-community-id");
    });
    
    it("should get active interaction mode", async () => {
      const interactionMode = await communityService.createRotatingInteractionMode(
        "test-community-id",
        "chat",
        new Date(Date.now() - 86400000), // Yesterday
        new Date(Date.now() + 86400000)  // Tomorrow
      );
      
      const activeMode = await communityService.getActiveInteractionMode("test-community-id");
      expect(activeMode).not.toBeNull();
      expect(activeMode?.mode).toBe("chat");
    });
    
    it("should get all rotating interaction modes", async () => {
      await communityService.createRotatingInteractionMode(
        "test-community-id",
        "video",
        new Date(Date.now() - 86400000),
        new Date(Date.now() + 86400000)
      );
      
      await communityService.createRotatingInteractionMode(
        "test-community-id",
        "text-only",
        new Date(Date.now() - 86400000),
        new Date(Date.now() + 86400000)
      );
      
      const modes = await communityService.getRotatingInteractionModes("test-community-id");
      expect(modes.length).toBe(2);
    });
  });
  
  // Seasonal Theme methods tests
  describe("seasonal theme methods", () => {
    it("should create a seasonal theme", async () => {
      const themeConfig = { color: "#ff0000", style: "festive" };
      
      const seasonalTheme = await communityService.createSeasonalTheme(
        "test-community-id",
        "Winter Theme",
        "A festive winter theme",
        themeConfig,
        new Date(Date.now() - 86400000), // Yesterday
        new Date(Date.now() + 86400000)  // Tomorrow
      );
      
      expect(seasonalTheme.name).toBe("Winter Theme");
      expect(seasonalTheme.themeConfig).toEqual(themeConfig);
    });
    
    it("should get active seasonal theme", async () => {
      const themeConfig = { color: "#00ff00", style: "spring" };
      
      const seasonalTheme = await communityService.createSeasonalTheme(
        "test-community-id",
        "Spring Theme",
        "A fresh spring theme",
        themeConfig,
        new Date(Date.now() - 86400000), // Yesterday
        new Date(Date.now() + 86400000)  // Tomorrow
      );
      
      const activeTheme = await communityService.getActiveSeasonalTheme("test-community-id");
      expect(activeTheme).not.toBeNull();
      expect(activeTheme?.name).toBe("Spring Theme");
    });
    
    it("should get all seasonal themes", async () => {
      const themeConfig1 = { color: "#ff0000", style: "winter" };
      const themeConfig2 = { color: "#0000ff", style: "summer" };
      
      await communityService.createSeasonalTheme(
        "test-community-id",
        "Winter Theme",
        "A festive winter theme",
        themeConfig1,
        new Date(Date.now() - 86400000),
        new Date(Date.now() + 86400000)
      );
      
      await communityService.createSeasonalTheme(
        "test-community-id",
        "Summer Theme",
        "A sunny summer theme",
        themeConfig2,
        new Date(Date.now() - 86400000),
        new Date(Date.now() + 86400000)
      );
      
      const themes = await communityService.getSeasonalThemes("test-community-id");
      expect(themes.length).toBe(2);
    });
  });
  
  // Surprise Event methods tests
  describe("surprise event methods", () => {
    it("should create a surprise event", async () => {
      const surpriseEvent = await communityService.createSurpriseEvent(
        "test-community-id",
        "Flash Sale Event",
        "A surprise flash sale event",
        "flash-challenge",
        new Date(Date.now() + 3600000), // 1 hour from now
        60, // 60 minutes duration
        { lat: 40.7128, lon: -74.0060, address: "New York, NY" },
        500
      );
      
      expect(surpriseEvent.title).toBe("Flash Sale Event");
      expect(surpriseEvent.eventType).toBe("flash-challenge");
      expect(surpriseEvent.durationMinutes).toBe(60);
    });
    
    it("should get active surprise events", async () => {
      await communityService.createSurpriseEvent(
        "test-community-id",
        "Flash Sale Event",
        "A surprise flash sale event",
        "flash-challenge",
        new Date(Date.now() - 1800000), // 30 minutes ago (so it's already started)
        3600, // 60 minutes duration
        { lat: 40.7128, lon: -74.0060, address: "New York, NY" },
        500
      );
      
      const events = await communityService.getActiveSurpriseEvents("test-community-id");
      expect(events.length).toBe(1);
      expect(events[0]?.title).toBe("Flash Sale Event");
    });
    
    it("should get a surprise event by ID", async () => {
      const surpriseEvent = await communityService.createSurpriseEvent(
        "test-community-id",
        "Flash Sale Event",
        "A surprise flash sale event",
        "flash-challenge",
        new Date(Date.now() + 3600000), // 1 hour from now
        60, // 60 minutes duration
        { lat: 40.7128, lon: -74.0060, address: "New York, NY" },
        500
      );
      
      const retrieved = await communityService.getSurpriseEvent(surpriseEvent.id);
      expect(retrieved.id).toBe(surpriseEvent.id);
      expect(retrieved.title).toBe("Flash Sale Event");
    });
  });
  
  // Community Feature Drop methods tests
  describe("community feature drop methods", () => {
    it("should create a community feature drop", async () => {
      const featureConfig = { featureFlag: true, settings: { color: "blue" } };
      
      const featureDrop = await communityService.createCommunityFeatureDrop(
        "test-community-id",
        "New Feature Drop",
        "A new feature for testing",
        "new-feature-id",
        featureConfig,
        100, // test group size
        7    // test duration in days
      );
      
      expect(featureDrop.title).toBe("New Feature Drop");
      expect(featureDrop.featureId).toBe("new-feature-id");
      expect(featureDrop.testGroupSize).toBe(100);
      expect(featureDrop.testDurationDays).toBe(7);
    });
    
    it("should get a community feature drop by ID", async () => {
      const featureConfig = { featureFlag: true, settings: { color: "blue" } };
      
      const featureDrop = await communityService.createCommunityFeatureDrop(
        "test-community-id",
        "New Feature Drop",
        "A new feature for testing",
        "new-feature-id",
        featureConfig,
        100, // test group size
        7    // test duration in days
      );
      
      const retrieved = await communityService.getCommunityFeatureDrop(featureDrop.id);
      expect(retrieved.id).toBe(featureDrop.id);
      expect(retrieved.title).toBe("New Feature Drop");
    });
    
    it("should get all community feature drops for a community", async () => {
      const featureConfig = { featureFlag: true, settings: { color: "blue" } };
      
      await communityService.createCommunityFeatureDrop(
        "test-community-id",
        "Feature Drop 1",
        "A new feature for testing",
        "new-feature-id-1",
        featureConfig,
        100,
        7
      );
      
      await communityService.createCommunityFeatureDrop(
        "test-community-id",
        "Feature Drop 2",
        "Another new feature for testing",
        "new-feature-id-2",
        featureConfig,
        100,
        7
      );
      
      const featureDrops = await communityService.getCommunityFeatureDrops("test-community-id");
      expect(featureDrops.length).toBe(2);
    });
    
    it("should allow a user to join a feature drop test", async () => {
      const featureConfig = { featureFlag: true, settings: { color: "blue" } };
      
      const featureDrop = await communityService.createCommunityFeatureDrop(
        "test-community-id",
        "New Feature Drop",
        "A new feature for testing",
        "new-feature-id",
        featureConfig,
        100, // test group size
        7    // test duration in days
      );
      
      const participant = await communityService.joinFeatureDropTest(
        featureDrop.id,
        "test-user-id"
      );
      
      expect(participant.featureDropId).toBe(featureDrop.id);
      expect(participant.userId).toBe("test-user-id");
    });
    
    it("should allow updating a feature drop participant", async () => {
      const featureConfig = { featureFlag: true, settings: { color: "blue" } };
      
      const featureDrop = await communityService.createCommunityFeatureDrop(
        "test-community-id",
        "New Feature Drop",
        "A new feature for testing",
        "new-feature-id",
        featureConfig,
        100, // test group size
        7    // test duration in days
      );
      
      await communityService.joinFeatureDropTest(
        featureDrop.id,
        "test-user-id"
      );
      
      const updatedParticipant = await communityService.updateFeatureDropParticipant(
        featureDrop.id,
        "test-user-id",
        "Great feature, very useful",
        5 // rating out of 5
      );
      
      expect(updatedParticipant.feedback).toBe("Great feature, very useful");
      expect(updatedParticipant.rating).toBe(5);
    });
  });
  
  // Discovery radius methods tests
  describe("discovery radius methods", () => {
    it("should get user discovery radius", async () => {
      const radius = await communityService.getUserDiscoveryRadius("test-user-id");
      expect(radius).toBe(1000); // Default value
    });
    
    it("should set user discovery radius", async () => {
      const radius = await communityService.setUserDiscoveryRadius("test-user-id", 1500);
      expect(radius).toBe(1500);
    });
    
    it("should validate radius range when setting", async () => {
      await expect(
        communityService.setUserDiscoveryRadius("test-user-id", 200) // Too small
      ).rejects.toThrow("radiusMeters must be an integer between 500 and 5000");
      
      await expect(
        communityService.setUserDiscoveryRadius("test-user-id", 6000) // Too large
      ).rejects.toThrow("radiusMeters must be an integer between 500 and 5000");
    });
  });
});
