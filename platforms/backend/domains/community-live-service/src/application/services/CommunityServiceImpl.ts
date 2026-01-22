import { CommunityService, LiveSessionReplay } from "./CommunityService";
import { CommunityRepository } from "../../domain/repositories/CommunityRepository";
import {
  Community,
  CommunityMember,
  CommunityTransaction,
  LiveSession,
  LiveChat,
  PostFlair,
  Post,
  AuditLog,
} from "../../domain/models/Community";
import { UserProfileServiceClient } from "../../infrastructure/services/UserProfileServiceClient";
import { AIGatewayClient } from "../../infrastructure/services/AIGatewayClient";
import {
  VideoServiceClient,
  StreamSession,
  Recording,
} from "../../infrastructure/services/VideoServiceClient";
import { PaymentsServiceClient } from "../../infrastructure/services/PaymentsServiceClient";
import { withSpan } from "../../utils/tracing";
import { incrementSubscriptionPaymentSuccess } from "../../presentation/middleware/metrics";
import { EventsSchedulingServiceClient } from "../../infrastructure/services/EventsSchedulingServiceClient";
// UUID generation would be handled by the repository implementation

export class CommunityServiceImpl implements CommunityService {
  private userProfileServiceClient: UserProfileServiceClient | null = null;
  private aiGatewayClient: AIGatewayClient | null = null;
  private videoServiceClient: VideoServiceClient | null = null;
  private paymentsServiceClient: PaymentsServiceClient | null = null;
  private userSettingsClient: import("../../infrastructure/services/UserSettingsServiceClient").UserSettingsServiceClient | null = null;
  private searchDiscoveryClient: import("../../infrastructure/services/SearchDiscoveryServiceClient").SearchDiscoveryServiceClient | null = null;
  private eventsSchedulingServiceClient: EventsSchedulingServiceClient | null = null;
  constructor(private readonly communityRepository: CommunityRepository) {}

  setUserProfileServiceClient(
    userProfileServiceClient: UserProfileServiceClient,
  ): void {
    this.userProfileServiceClient = userProfileServiceClient;
  }

  setAIGatewayClient(aiGatewayClient: AIGatewayClient): void {
    this.aiGatewayClient = aiGatewayClient;
  }

  setVideoServiceClient(videoServiceClient: VideoServiceClient): void {
    this.videoServiceClient = videoServiceClient;
  }

  setPaymentsServiceClient(paymentsServiceClient: PaymentsServiceClient): void {
    this.paymentsServiceClient = paymentsServiceClient;
  }

  setUserSettingsClient(userSettingsClient: import("../../infrastructure/services/UserSettingsServiceClient").UserSettingsServiceClient): void {
    this.userSettingsClient = userSettingsClient;
  }

  setSearchDiscoveryClient(searchDiscoveryClient: import("../../infrastructure/services/SearchDiscoveryServiceClient").SearchDiscoveryServiceClient): void {
    this.searchDiscoveryClient = searchDiscoveryClient;
  }

  setEventsSchedulingServiceClient(eventsSchedulingServiceClient: EventsSchedulingServiceClient): void {
    this.eventsSchedulingServiceClient = eventsSchedulingServiceClient;
  }

  async createCommunity(
    name: string,
    description: string,
    type: "public" | "private" | "premium",
    joinFee: number,
    currency: string,
    ownerId: string,
  ): Promise<Community> {
    return withSpan("createCommunity", async () => {
      // Validate inputs
      if (!name || name.trim().length === 0) {
        throw new Error("Community name is required");
      }

      // For premium communities, require KYC2 verification and payout setup
      if (type === "premium") {
        if (joinFee <= 0) {
          throw new Error("Premium communities must have a positive join fee");
        }

        // Require user profile service to be available for premium communities
        if (!this.userProfileServiceClient) {
          throw new Error(
            "User profile service is not available. Cannot verify KYC status for premium community creation.",
          );
        }

        const profile =
          await this.userProfileServiceClient.getUserProfile(ownerId);
        if (!profile) {
          throw new Error("User profile not found");
        }

        // Check KYC2 verification
        if (profile.kycLevel < 2) {
          throw new Error(
            "Only KYC2 verified users can create premium communities",
          );
        }

        // Check payout setup
        if (!profile.payoutInfoRef) {
          throw new Error(
            "Users must have payout information set up to create premium communities",
          );
        }
      }

      const community: Omit<Community, "id" | "createdAt" | "updatedAt"> = {
        name: name.trim(),
        description: description?.trim() || "",
        type,
        joinFee,
        currency,
        status: "active",
        ownerId,
      };

      return this.communityRepository.createCommunity(community);
    });
  }

  async getCommunity(id: string): Promise<Community> {
    return withSpan("getCommunity", async () => {
      const community = await this.communityRepository.getCommunityById(id);
      if (!community) {
        throw new Error(`Community with id ${id} not found`);
      }
      return community;
    });
  }

  async updateCommunity(
    id: string,
    updates: Partial<
      Omit<Community, "id" | "createdAt" | "updatedAt" | "ownerId">
    >,
  ): Promise<Community> {
    return withSpan("updateCommunity", async () => {
      // Get existing community to ensure it exists
      await this.getCommunity(id);

      // Prevent changing owner
      if ("ownerId" in updates) {
        throw new Error("Cannot change community owner");
      }

      return this.communityRepository.updateCommunity(id, updates);
    });
  }

  async deleteCommunity(id: string): Promise<boolean> {
    return withSpan("deleteCommunity", async () => {
      return this.communityRepository.deleteCommunity(id);
    });
  }

  async searchCommunities(
    query: string,
    limit: number,
    offset: number,
  ): Promise<Community[]> {
    return withSpan("searchCommunities", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }
      return this.communityRepository.searchCommunities(query, limit, offset);
    });
  }

  async joinCommunity(
    communityId: string,
    userId: string,
  ): Promise<CommunityMember> {
    return withSpan("joinCommunity", async () => {
      // Get community to check if it exists and its type
      const community = await this.getCommunity(communityId);

      // Check if user is already a member
      const isMember = await this.isUserMember(communityId, userId);
      if (isMember) {
        throw new Error("User is already a member of this community");
      }

      // For premium communities, require payment
      if (community.type === "premium") {
        throw new Error("Must purchase membership for premium communities");
      }

      const member: Omit<CommunityMember, "id" | "joinedAt"> = {
        communityId,
        userId,
        role: "member",
      };

      return this.communityRepository.addMember(member);
    });
  }

  async leaveCommunity(communityId: string, userId: string): Promise<boolean> {
    return withSpan("leaveCommunity", async () => {
      return this.communityRepository.removeMember(communityId, userId);
    });
  }

  async getCommunityMembers(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityMember[]> {
    return withSpan("getCommunityMembers", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }
      return this.communityRepository.getMembers(communityId, limit, offset);
    });
  }

  async isUserMember(communityId: string, userId: string): Promise<boolean> {
    return withSpan("isUserMember", async () => {
      return this.communityRepository.isMember(communityId, userId);
    });
  }

  async getUserRole(
    communityId: string,
    userId: string,
  ): Promise<CommunityMember["role"] | null> {
    return withSpan("getUserRole", async () => {
      return this.communityRepository.getMemberRole(communityId, userId);
    });
  }

  async convertToPremium(
    communityId: string,
    joinFee: number,
    currency: string,
  ): Promise<Community> {
    return withSpan("convertToPremium", async () => {
      if (joinFee <= 0) {
        throw new Error("Premium communities must have a positive join fee");
      }

      // Get the community to check ownership and current type
      const community = await this.getCommunity(communityId);

      // For premium communities, require KYC2 verification and payout setup
      // Require user profile service to be available for premium communities
      if (!this.userProfileServiceClient) {
        throw new Error(
          "User profile service is not available. Cannot verify KYC status for premium community conversion.",
        );
      }

      const profile = await this.userProfileServiceClient.getUserProfile(
        community.ownerId,
      );
      if (!profile) {
        throw new Error("User profile not found");
      }

      // Check KYC2 verification
      if (profile.kycLevel < 2) {
        throw new Error(
          "Only KYC2 verified users can convert communities to premium",
        );
      }

      // Check payout setup
      if (!profile.payoutInfoRef) {
        throw new Error(
          "Users must have payout information set up to convert communities to premium",
        );
      }

      return this.updateCommunity(communityId, {
        type: "premium",
        joinFee,
        currency,
      });
    });
  }

  async purchaseMembership(
    communityId: string,
    userId: string,
  ): Promise<CommunityTransaction> {
    return withSpan("purchaseMembership", async () => {
      // Get community to check if it's premium
      const community = await this.getCommunity(communityId);

      if (community.type !== "premium") {
        throw new Error("Can only purchase membership for premium communities");
      }

      // Check if user is already a member
      const isMember = await this.isUserMember(communityId, userId);
      if (isMember) {
        throw new Error("User is already a member of this community");
      }

      // Check if payments service is available
      if (!this.paymentsServiceClient) {
        throw new Error("Payments service is not configured");
      }

      // Create payment intent through Payments Orchestration Service
      const paymentIntent =
        await this.paymentsServiceClient.createPaymentIntent({
          amount: community.joinFee * 100, // Convert to cents
          currency: community.currency.toLowerCase(),
          payerId: userId,
          methodToken: "default", // In a real implementation, this would be a tokenized payment method
        });

      // Create transaction
      const transaction: Omit<
        CommunityTransaction,
        "id" | "createdAt" | "updatedAt"
      > = {
        communityId,
        userId,
        amount: community.joinFee,
        platformCut: community.joinFee * 0.4, // 40% commission
        status: "pending",
      };

      const createdTransaction =
        await this.communityRepository.createTransaction(transaction);

      try {
        // Add user as member
        const member: Omit<CommunityMember, "id" | "joinedAt"> = {
          communityId,
          userId,
          role: "member",
        };

        await this.communityRepository.addMember(member);

        // Update transaction status to completed
        const updatedTransaction =
          await this.communityRepository.updateTransaction(
            createdTransaction.id,
            {
              status: "completed",
            },
          );

        incrementSubscriptionPaymentSuccess();
        return updatedTransaction;
      } catch (error) {
        // If membership creation fails, update transaction status to failed
        await this.communityRepository.updateTransaction(
          createdTransaction.id,
          {
            status: "failed",
          },
        );

        // Also refund the payment if it was captured
        if (paymentIntent.status === "captured") {
          await this.paymentsServiceClient.refundPayment({
            paymentIntentId: paymentIntent.id,
            amount: community.joinFee * 100, // Convert to cents
            reason: "Membership creation failed",
          });
        }

        throw error;
      }
    });
  }

  async startLiveSession(
    communityId: string,
    userId: string,
  ): Promise<LiveSession> {
    return withSpan("startLiveSession", async () => {
      // Check if user is a member and has appropriate permissions
      // In a real implementation, we would check the user's role

      const session: Omit<LiveSession, "id" | "createdAt" | "updatedAt"> = {
        communityId,
        state: "started",
        startedAt: new Date(),
      };

      return this.communityRepository.createLiveSession(session);
    });
  }

  async endLiveSession(sessionId: string): Promise<LiveSession> {
    return withSpan("endLiveSession", async () => {
      const session =
        await this.communityRepository.getLiveSessionById(sessionId);
      if (!session) {
        throw new Error(`Live session with id ${sessionId} not found`);
      }

      // Update the session with endedAt timestamp
      const endedAt = new Date();
      const updates: Partial<LiveSession> = {
        state: "ended",
        endedAt,
      };

      // Calculate duration if startedAt exists
      if (session.startedAt) {
        const durationSeconds = Math.floor(
          (endedAt.getTime() - session.startedAt.getTime()) / 1000,
        );
        updates.durationSeconds = durationSeconds;

        // Auto-refund if duration is less than 2 minutes (120 seconds)
        if (durationSeconds < 120) {
          updates.autoRefunded = true;
        }
      } else {
        // Auto-refund if stream failed to start (no startedAt timestamp)
        updates.autoRefunded = true;
      }

      return this.communityRepository.updateLiveSession(sessionId, updates);
    });
  }

  async getLiveSessions(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<LiveSession[]> {
    return withSpan("getLiveSessions", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }
      return this.communityRepository.getLiveSessionsByCommunity(
        communityId,
        limit,
        offset,
      );
    });
  }

  async getActiveLiveSessions(
    limit: number,
    offset: number,
  ): Promise<LiveSession[]> {
    return withSpan("getActiveLiveSessions", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }
      return this.communityRepository.getActiveLiveSessions(limit, offset);
    });
  }

  async startVideoStream(
    communityId: string,
    userId: string,
  ): Promise<StreamSession> {
    return withSpan("startVideoStream", async () => {
      if (!this.videoServiceClient) {
        throw new Error("Video service is not configured");
      }

      return this.videoServiceClient.createStreamSession(communityId, userId);
    });
  }

  async endVideoStream(streamSessionId: string): Promise<StreamSession> {
    return withSpan("endVideoStream", async () => {
      if (!this.videoServiceClient) {
        throw new Error("Video service is not configured");
      }

      return this.videoServiceClient.endStreamSession(streamSessionId);
    });
  }

  async getStreamRecording(streamSessionId: string): Promise<Recording | null> {
    return withSpan("getStreamRecording", async () => {
      if (!this.videoServiceClient) {
        throw new Error("Video service is not configured");
      }

      return this.videoServiceClient.getRecording(streamSessionId);
    });
  }

  async getLiveSessionReplay(sessionId: string): Promise<LiveSessionReplay> {
    return withSpan("getLiveSessionReplay", async () => {
      // Get the live session
      const session =
        await this.communityRepository.getLiveSessionById(sessionId);
      if (!session) {
        throw new Error(`Live session with id ${sessionId} not found`);
      }

      // Check if session has a recording
      if (!session.recordingRef) {
        throw new Error(`No recording available for live session ${sessionId}`);
      }

      // Check if session has duration
      if (
        session.durationSeconds === undefined ||
        session.durationSeconds <= 0
      ) {
        throw new Error(`Invalid duration for live session ${sessionId}`);
      }

      // Get chat messages for the session
      const chatMessages = await this.communityRepository.getChatMessages(
        sessionId,
        1000,
        0,
      );

      // Create the replay object
      const replay: LiveSessionReplay = {
        id: session.id,
        communityId: session.communityId,
        recordingRef: session.recordingRef,
        durationSeconds: session.durationSeconds,
        startedAt: session.startedAt!,
        endedAt: session.endedAt!,
        chatMessages,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
      };

      return replay;
    });
  }

  async sendChatMessage(
    sessionId: string,
    userId: string,
    message: string,
  ): Promise<LiveChat> {
    return withSpan("sendChatMessage", async () => {
      if (!message || message.trim().length === 0) {
        throw new Error("Message cannot be empty");
      }

      // In a real implementation, we would validate that the session exists
      // and that the user has permission to send messages

      const chat: Omit<LiveChat, "id" | "timestamp"> = {
        sessionId,
        userId,
        message: message.trim(),
      };

      return this.communityRepository.addChatMessage(chat);
    });
  }

  async getChatMessages(
    sessionId: string,
    limit: number,
    offset: number,
  ): Promise<LiveChat[]> {
    return withSpan("getChatMessages", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }
      return this.communityRepository.getChatMessages(sessionId, limit, offset);
    });
  }

  async moderateChatMessage(id: string, flag: boolean): Promise<LiveChat> {
    return withSpan("moderateChatMessage", async () => {
      return this.communityRepository.moderateChatMessage(id, flag);
    });
  }

  async moderateChatMessageWithAI(
    content: string,
    userId: string,
  ): Promise<boolean> {
    return withSpan("moderateChatMessageWithAI", async () => {
      if (!this.aiGatewayClient) {
        // If AI Gateway is not configured, allow the message
        return true;
      }

      try {
        const result = await this.aiGatewayClient.moderateChatContent(
          content,
          userId,
        );
        return result.suggestedAction !== "block";
      } catch (error) {
        // If AI moderation fails, allow the message but log the error
        console.error("AI moderation failed:", error);
        return true;
      }
    });
  }

  async reportModerationFeedback(
    contentId: string,
    actualDecision: "allow" | "block",
  ): Promise<void> {
    return withSpan("reportModerationFeedback", async () => {
      if (!this.aiGatewayClient) {
        // If AI Gateway is not configured, do nothing
        return;
      }

      try {
        await this.aiGatewayClient.reportModerationFeedback(
          contentId,
          actualDecision,
        );
      } catch (error) {
        // If feedback reporting fails, log the error but don't throw
        console.error("AI moderation feedback reporting failed:", error);
      }
    });
  }

  // Audio room operations
  async createAudioRoom(
    communityId: string,
    name: string,
    description: string,
  ): Promise<LiveSession> {
    return withSpan("createAudioRoom", async () => {
      // Validate inputs
      if (!name || name.trim().length === 0) {
        throw new Error("Audio room name is required");
      }

      // Check if community exists
      await this.getCommunity(communityId);

      const session: Omit<LiveSession, "id" | "createdAt" | "updatedAt"> = {
        communityId,
        state: "started",
        startedAt: new Date(),
      };

      return this.communityRepository.createLiveSession(session);
    });
  }

  async joinAudioRoom(sessionId: string, userId: string): Promise<void> {
    return withSpan("joinAudioRoom", async () => {
      // In a real implementation, we would track participants in audio rooms
      // For now, we'll just validate that the session exists
      await this.communityRepository.getLiveSessionById(sessionId);
    });
  }

  async leaveAudioRoom(sessionId: string, userId: string): Promise<void> {
    return withSpan("leaveAudioRoom", async () => {
      // In a real implementation, we would remove participants from audio rooms
      // For now, we'll just validate that the session exists
      await this.communityRepository.getLiveSessionById(sessionId);
    });
  }

  async getAudioRoomParticipants(
    sessionId: string,
  ): Promise<{ userId: string; joinedAt: Date }[]> {
    return withSpan("getAudioRoomParticipants", async () => {
      // In a real implementation, we would retrieve the list of participants
      // For now, we'll return an empty array
      return [];
    });
  }

  // Time-bound room operations
  async createTimeBoundRoom(
    communityId: string,
    name: string,
    description: string,
    durationMinutes: number,
    maxParticipants?: number,
  ): Promise<LiveSession> {
    return withSpan("createTimeBoundRoom", async () => {
      // Validate inputs
      if (!name || name.trim().length === 0) {
        throw new Error("Time-bound room name is required");
      }
      
      if (durationMinutes <= 0 || durationMinutes > 300) { // Max 5 hours
        throw new Error("Duration must be between 1 and 300 minutes");
      }

      // Check if community exists
      await this.getCommunity(communityId);

      const session: Omit<LiveSession, "id" | "createdAt" | "updatedAt"> = {
        communityId,
        state: "started",
        startedAt: new Date(),
        meta: {
          roomType: "time-bound",
          name: name.trim(),
          description: description?.trim(),
          durationMinutes,
          maxParticipants: maxParticipants || 100, // Default max 100 participants
          roomName: name.trim(),
          roomDescription: description?.trim(),
        },
      };

      const createdSession = await this.communityRepository.createLiveSession(session);
      
      // Set up automatic room ending after the specified duration
      setTimeout(async () => {
        try {
          await this.endLiveSession(createdSession.id);
        } catch (error) {
          console.error(`Failed to automatically end time-bound room ${createdSession.id}:`, error);
        }
      }, durationMinutes * 60 * 1000); // Convert minutes to milliseconds
      
      return createdSession;
    });
  }

  async joinTimeBoundRoom(sessionId: string, userId: string): Promise<void> {
    return withSpan("joinTimeBoundRoom", async () => {
      const session = await this.communityRepository.getLiveSessionById(sessionId);
      if (!session) {
        throw new Error(`Time-bound room with id ${sessionId} not found`);
      }
      
      if (session.state !== "started") {
        throw new Error(`Time-bound room is not active`);
      }
      
      // Check if room has reached max participants
      if (session.meta?.maxParticipants) {
        const participants = await this.getTimeBoundRoomParticipants(sessionId);
        if (participants.length >= session.meta.maxParticipants) {
          throw new Error("Room has reached maximum number of participants");
        }
      }
      
      // In a real implementation, we would add the user to the room participants
      // For now, we'll just validate that the session exists
      console.log(`User ${userId} joined time-bound room ${sessionId}`);
    });
  }

  async leaveTimeBoundRoom(sessionId: string, userId: string): Promise<void> {
    return withSpan("leaveTimeBoundRoom", async () => {
      // In a real implementation, we would remove the user from the room participants
      // For now, we'll just validate that the session exists
      await this.communityRepository.getLiveSessionById(sessionId);
      console.log(`User ${userId} left time-bound room ${sessionId}`);
    });
  }

  async getTimeBoundRoomParticipants(
    sessionId: string,
  ): Promise<{ userId: string; joinedAt: Date }[]> {
    return withSpan("getTimeBoundRoomParticipants", async () => {
      // In a real implementation, we would retrieve the list of participants
      // For now, we'll return an empty array
      return [];
    });
  }

  async endRoomEarly(sessionId: string, userId: string): Promise<LiveSession> {
    return withSpan("endRoomEarly", async () => {
      const session = await this.communityRepository.getLiveSessionById(sessionId);
      if (!session) {
        throw new Error(`Time-bound room with id ${sessionId} not found`);
      }
      
      // In a real implementation, we would check if the user has permission to end the room
      // For now, we'll allow ending the room
      return this.endLiveSession(sessionId);
    });
  }

  // Co-watching session operations
  async createCoWatchingSession(
    communityId: string,
    name: string,
    description: string,
    contentId: string,
    durationMinutes?: number,
  ): Promise<LiveSession> {
    return withSpan("createCoWatchingSession", async () => {
      // Validate inputs
      if (!name || name.trim().length === 0) {
        throw new Error("Co-watching session name is required");
      }
      
      if (!contentId || contentId.trim().length === 0) {
        throw new Error("Content ID is required for co-watching session");
      }

      // Check if community exists
      await this.getCommunity(communityId);

      const session: Omit<LiveSession, "id" | "createdAt" | "updatedAt"> = {
        communityId,
        state: "started",
        startedAt: new Date(),
        meta: {
          roomType: "co-watching",
          name: name.trim(),
          description: description?.trim(),
          contentId: contentId.trim(),
          durationMinutes: durationMinutes || 120, // Default 2 hours
          playbackState: {
            position: 0,
            isPlaying: false,
            lastUpdatedBy: "system",
            timestamp: new Date(),
          },
        },
      };

      const createdSession = await this.communityRepository.createLiveSession(session);
      
      // Set up automatic session ending after the specified duration if provided
      if (durationMinutes) {
        setTimeout(async () => {
          try {
            await this.endLiveSession(createdSession.id);
          } catch (error) {
            console.error(`Failed to automatically end co-watching session ${createdSession.id}:`, error);
          }
        }, durationMinutes * 60 * 1000); // Convert minutes to milliseconds
      }
      
      return createdSession;
    });
  }

  async joinCoWatchingSession(sessionId: string, userId: string): Promise<void> {
    return withSpan("joinCoWatchingSession", async () => {
      const session = await this.communityRepository.getLiveSessionById(sessionId);
      if (!session) {
        throw new Error(`Co-watching session with id ${sessionId} not found`);
      }
      
      if (session.state !== "started") {
        throw new Error(`Co-watching session is not active`);
      }
      
      // In a real implementation, we would add the user to the session participants
      // For now, we'll just validate that the session exists
      console.log(`User ${userId} joined co-watching session ${sessionId}`);
    });
  }

  async leaveCoWatchingSession(sessionId: string, userId: string): Promise<void> {
    return withSpan("leaveCoWatchingSession", async () => {
      // In a real implementation, we would remove the user from the session participants
      // For now, we'll just validate that the session exists
      await this.communityRepository.getLiveSessionById(sessionId);
      console.log(`User ${userId} left co-watching session ${sessionId}`);
    });
  }

  async getCoWatchingSessionParticipants(
    sessionId: string,
  ): Promise<{ userId: string; joinedAt: Date }[]> {
    return withSpan("getCoWatchingSessionParticipants", async () => {
      // In a real implementation, we would retrieve the list of participants
      // For now, we'll return an empty array
      return [];
    });
  }

  async syncCoWatchingPlayback(sessionId: string, userId: string, position: number, action: 'play' | 'pause' | 'seek'): Promise<void> {
    return withSpan("syncCoWatchingPlayback", async () => {
      const session = await this.communityRepository.getLiveSessionById(sessionId);
      if (!session) {
        throw new Error(`Co-watching session with id ${sessionId} not found`);
      }
      
      if (session.state !== "started") {
        throw new Error(`Co-watching session is not active`);
      }
      
      // Update the playback state in the session metadata
      const updatedMeta = {
        ...session.meta,
        playbackState: {
          position,
          isPlaying: action === 'play',
          lastUpdatedBy: userId,
          timestamp: new Date(),
        },
      };
      
      await this.communityRepository.updateLiveSession(sessionId, {
        meta: updatedMeta,
      });
      
      // In a real implementation, we would broadcast this update to all participants
      console.log(`Playback sync: ${action} at position ${position} by user ${userId} in session ${sessionId}`);
    });
  }

  async getCoWatchingPlaybackState(sessionId: string): Promise<{ position: number; isPlaying: boolean; lastUpdatedBy: string; timestamp: Date }> {
    return withSpan("getCoWatchingPlaybackState", async () => {
      const session = await this.communityRepository.getLiveSessionById(sessionId);
      if (!session) {
        throw new Error(`Co-watching session with id ${sessionId} not found`);
      }
      
      if (session.state !== "started") {
        throw new Error(`Co-watching session is not active`);
      }
      
      // Return the playback state from the session metadata
      const playbackState = session.meta?.playbackState;
      if (!playbackState) {
        return {
          position: 0,
          isPlaying: false,
          lastUpdatedBy: "system",
          timestamp: new Date(),
        };
      }
      
      return playbackState;
    });
  }

  // Additional method implementations
  async isRoomActive(sessionId: string): Promise<boolean> {
    return withSpan("isRoomActive", async () => {
      const session = await this.communityRepository.getLiveSessionById(sessionId);
      if (!session) {
        return false;
      }
      
      return session.state === "started";
    });
  }

  // Exclusive content operations
  async createExclusiveContent(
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
  }> {
    return withSpan("createExclusiveContent", async () => {
      // Validate inputs
      if (!title || title.trim().length === 0) {
        throw new Error("Content title is required");
      }

      if (!content || content.trim().length === 0) {
        throw new Error("Content is required");
      }

      // Check if community exists
      await this.getCommunity(communityId);

      // In a real implementation, we would store exclusive content in a separate table
      // For now, we'll simulate the response
      return {
        id: "content-" + Date.now(),
        communityId,
        title: title.trim(),
        content: content.trim(),
        contentType,
        createdAt: new Date(),
      };
    });
  }

  async getExclusiveContent(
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
  > {
    return withSpan("getExclusiveContent", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }

      // Check if community exists
      await this.getCommunity(communityId);

      // In a real implementation, we would retrieve exclusive content from a separate table
      // For now, we'll return an empty array
      return [];
    });
  }

  // Analytics operations
  async getCommunityAnalytics(
    communityId: string,
  ): Promise<{
    memberCount: number;
    activeSessionCount: number;
    totalSessions: number;
    totalRevenue: number;
  }> {
    return withSpan("getCommunityAnalytics", async () => {
      // Check if community exists
      await this.getCommunity(communityId);

      // Get real analytics data
      const memberCount =
        await this.communityRepository.getCommunityMemberCount(communityId);
      const activeSessionCount =
        await this.communityRepository.getActiveLiveSessionCount(communityId);
      const totalSessions =
        await this.communityRepository.getTotalLiveSessions(communityId);
      const totalRevenue =
        await this.communityRepository.getTotalRevenue(communityId);

      return {
        memberCount,
        activeSessionCount,
        totalSessions,
        totalRevenue,
      };
    });
  }

  async getCommunityLeaderboard(
    limit: number,
  ): Promise<
    {
      communityId: string;
      name: string;
      memberCount: number;
      activityScore: number;
    }[]
  > {
    return withSpan("getCommunityLeaderboard", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }

      // Get top communities by member count and activity score
      const topByMembers =
        await this.communityRepository.getTopCommunitiesByMemberCount(limit);
      const topByActivity =
        await this.communityRepository.getTopCommunitiesByActivityScore(limit);

      // Combine the results
      const leaderboardMap = new Map<
        string,
        {
          communityId: string;
          name: string;
          memberCount: number;
          activityScore: number;
        }
      >();

      // Add communities from member count leaderboard
      for (const community of topByMembers) {
        leaderboardMap.set(community.communityId, {
          communityId: community.communityId,
          name: community.name,
          memberCount: community.memberCount,
          activityScore: 0,
        });
      }

      // Add communities from activity score leaderboard
      for (const community of topByActivity) {
        if (leaderboardMap.has(community.communityId)) {
          const existing = leaderboardMap.get(community.communityId)!;
          leaderboardMap.set(community.communityId, {
            ...existing,
            activityScore: community.activityScore,
          });
        } else {
          leaderboardMap.set(community.communityId, {
            communityId: community.communityId,
            name: community.name,
            memberCount: 0,
            activityScore: community.activityScore,
          });
        }
      }

      // Convert to array and sort by a combined score
      const leaderboard = Array.from(leaderboardMap.values())
        .map((community) => ({
          ...community,
          // Simple combined score (could be more sophisticated)
          combinedScore: community.memberCount + community.activityScore,
        }))
        .sort((a, b) => b.combinedScore - a.combinedScore)
        .slice(0, limit);

      // Remove the temporary combinedScore property
      return leaderboard.map(({ combinedScore, ...rest }) => rest);
    });
  }

  // Automoderator operations
  async createAutomoderatorRule(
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
  }> {
    return withSpan("createAutomoderatorRule", async () => {
      // Validate inputs
      if (!rule.pattern || rule.pattern.trim().length === 0) {
        throw new Error("Rule pattern is required");
      }

      if (rule.severity < 1 || rule.severity > 10) {
        throw new Error("Rule severity must be between 1 and 10");
      }

      // Check if community exists
      await this.getCommunity(communityId);

      // In a real implementation, we would store automoderator rules in a separate table
      // For now, we'll simulate the response
      return {
        id: "rule-" + Date.now(),
        communityId,
        pattern: rule.pattern,
        action: rule.action,
        severity: rule.severity,
        createdAt: new Date(),
      };
    });
  }

  async getAutomoderatorRules(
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
  > {
    return withSpan("getAutomoderatorRules", async () => {
      // Check if community exists
      await this.getCommunity(communityId);

      // In a real implementation, we would retrieve automoderator rules from a separate table
      // For now, we'll return an empty array
      return [];
    });
  }

  async applyAutomoderatorRules(
    content: string,
    communityId: string,
  ): Promise<{ isFlagged: boolean; matchedRules: string[] }> {
    return withSpan("applyAutomoderatorRules", async () => {
      // Check if community exists
      await this.getCommunity(communityId);

      // In a real implementation, we would apply automoderator rules to the content
      // For now, we'll return a default response
      return {
        isFlagged: false,
        matchedRules: [],
      };
    });
  }

  // Background job operations
  async findMembershipsExpiringSoon(days: number): Promise<CommunityMember[]> {
    return withSpan("findMembershipsExpiringSoon", async () => {
      return this.communityRepository.findMembershipsExpiringSoon(days);
    });
  }

  async findExpiredMemberships(): Promise<CommunityMember[]> {
    return withSpan("findExpiredMemberships", async () => {
      return this.communityRepository.findExpiredMemberships();
    });
  }

  async updateMember(
    memberId: string,
    updates: Partial<CommunityMember>,
  ): Promise<CommunityMember> {
    return withSpan("updateMember", async () => {
      return this.communityRepository.updateMember(memberId, updates);
    });
  }

  async findEndedLiveSessionsWithoutRecording(): Promise<LiveSession[]> {
    return withSpan("findEndedLiveSessionsWithoutRecording", async () => {
      return this.communityRepository.findEndedLiveSessionsWithoutRecording();
    });
  }

  async findLiveSessionsForMetrics(since: Date): Promise<LiveSession[]> {
    return withSpan("findLiveSessionsForMetrics", async () => {
      return this.communityRepository.findLiveSessionsForMetrics(since);
    });
  }

  async findExpiredRecordings(expirationDate: Date): Promise<LiveSession[]> {
    return withSpan("findExpiredRecordings", async () => {
      return this.communityRepository.findExpiredRecordings(expirationDate);
    });
  }

  async updateLiveSession(
    sessionId: string,
    updates: Partial<LiveSession>,
  ): Promise<LiveSession> {
    return withSpan("updateLiveSession", async () => {
      return this.communityRepository.updateLiveSession(sessionId, updates);
    });
  }

  sanitizeChatMessage(message: string): string {
    return this.communityRepository.sanitizeChatMessage(message);
  }

  // Discovery radius operations
  async getUserDiscoveryRadius(userId: string): Promise<number> {
    return withSpan("getUserDiscoveryRadius", async () => {
      // Try repository first
      const repoRadius = await this.communityRepository.getUserDiscoveryRadius(userId);
      if (repoRadius && repoRadius >= 500 && repoRadius <= 5000) {
        return repoRadius;
      }

      // Fallback to user settings service if available
      if (this.userSettingsClient) {
        const settingsRadius = await this.userSettingsClient.getDiscoveryRadius(userId);
        if (settingsRadius && settingsRadius >= 500 && settingsRadius <= 5000) {
          return settingsRadius;
        }
      }

      // Default radius (meters)
      return 1000;
    });
  }

  async setUserDiscoveryRadius(userId: string, radiusMeters: number): Promise<number> {
    return withSpan("setUserDiscoveryRadius", async () => {
      // Validate range
      if (!Number.isInteger(radiusMeters) || radiusMeters < 500 || radiusMeters > 5000) {
        throw new Error("radiusMeters must be an integer between 500 and 5000");
      }

      const saved = await this.communityRepository.setUserDiscoveryRadius(userId, radiusMeters);
      return saved;
    });
  }

  // Post flair operations
  async createPostFlair(
    communityId: string,
    name: string,
    color: string,
    icon?: string,
  ): Promise<PostFlair> {
    return withSpan("createPostFlair", async () => {
      // Validate inputs
      if (!name || name.trim().length === 0) {
        throw new Error("Post flair name is required");
      }

      if (!color || !/^#[0-9A-F]{6}$/i.test(color)) {
        throw new Error("Valid hex color code is required");
      }

      // Check if community exists
      await this.getCommunity(communityId);

      const flair: Omit<PostFlair, "id" | "createdAt" | "updatedAt"> = {
        communityId,
        name: name.trim(),
        color,
        icon: icon?.trim(),
      };

      return this.communityRepository.createPostFlair(flair);
    });
  }

  async getPostFlairs(communityId: string): Promise<PostFlair[]> {
    return withSpan("getPostFlairs", async () => {
      // Check if community exists
      await this.getCommunity(communityId);

      return this.communityRepository.getPostFlairsByCommunity(communityId);
    });
  }

  async updatePostFlair(
    id: string,
    updates: Partial<Omit<PostFlair, "id" | "createdAt" | "updatedAt">>,
  ): Promise<PostFlair> {
    return withSpan("updatePostFlair", async () => {
      // Validate color if provided
      if (updates.color && !/^#[0-9A-F]{6}$/i.test(updates.color)) {
        throw new Error("Valid hex color code is required");
      }

      // Validate name if provided
      if (updates.name && updates.name.trim().length === 0) {
        throw new Error("Post flair name cannot be empty");
      }

      return this.communityRepository.updatePostFlair(id, updates);
    });
  }

  async deletePostFlair(id: string): Promise<boolean> {
    return withSpan("deletePostFlair", async () => {
      return this.communityRepository.deletePostFlair(id);
    });
  }

  // Post operations
  async createPost(
    communityId: string,
    userId: string,
    title: string,
    content: string,
    contentType: "text" | "image" | "video",
    flairId?: string,
    isExclusive: boolean = false,
  ): Promise<Post> {
    return withSpan("createPost", async () => {
      // Validate inputs
      if (!title || title.trim().length === 0) {
        throw new Error("Post title is required");
      }

      if (!content || content.trim().length === 0) {
        throw new Error("Post content is required");
      }

      if (!["text", "image", "video"].includes(contentType)) {
        throw new Error("Content type must be one of: text, image, video");
      }

      // Check if community exists
      await this.getCommunity(communityId);

      // Check if user is a member
      const isMember = await this.isUserMember(communityId, userId);
      if (!isMember) {
        throw new Error(
          "User must be a member of the community to create a post",
        );
      }

      // Check if flair exists if provided
      if (flairId) {
        const flair = await this.communityRepository.getPostFlairById(flairId);
        if (!flair || flair.communityId !== communityId) {
          throw new Error("Invalid post flair");
        }
      }

      const post: Omit<Post, "id" | "createdAt" | "updatedAt"> = {
        communityId,
        userId,
        title: title.trim(),
        content: content.trim(),
        contentType,
        flairId,
        isExclusive,
      };

      return this.communityRepository.createPost(post);
    });
  }

  async getPosts(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]> {
    return withSpan("getPosts", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }

      // Check if community exists
      await this.getCommunity(communityId);

      return this.communityRepository.getPostsByCommunity(
        communityId,
        limit,
        offset,
      );
    });
  }

  async getExclusivePosts(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]> {
    return withSpan("getExclusivePosts", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }

      // Check if community exists
      await this.getCommunity(communityId);

      return this.communityRepository.getExclusivePostsByCommunity(
        communityId,
        limit,
        offset,
      );
    });
  }

  async updatePost(
    id: string,
    updates: Partial<
      Omit<Post, "id" | "createdAt" | "updatedAt" | "communityId" | "userId">
    >,
  ): Promise<Post> {
    return withSpan("updatePost", async () => {
      // Validate title if provided
      if (updates.title && updates.title.trim().length === 0) {
        throw new Error("Post title cannot be empty");
      }

      // Validate content if provided
      if (updates.content && updates.content.trim().length === 0) {
        throw new Error("Post content cannot be empty");
      }

      // Validate content type if provided
      if (
        updates.contentType &&
        !["text", "image", "video"].includes(updates.contentType)
      ) {
        throw new Error("Content type must be one of: text, image, video");
      }

      return this.communityRepository.updatePost(id, updates);
    });
  }

  async deletePost(id: string): Promise<boolean> {
    return withSpan("deletePost", async () => {
      return this.communityRepository.deletePost(id);
    });
  }

  // Audit log methods for DSR support
  async createAuditLog(
    userId: string,
    action: "create" | "read" | "update" | "delete" | "redact",
    resourceType: string,
    resourceId: string,
    details: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<void> {
    return withSpan("createAuditLog", async () => {
      const auditLog: Omit<AuditLog, "id" | "createdAt"> = {
        userId,
        action,
        resourceType,
        resourceId,
        details,
        ipAddress,
        userAgent,
      };

      await this.communityRepository.createAuditLog(auditLog);
    });
  }

  async getAuditLogsByUser(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<AuditLog[]> {
    return withSpan("getAuditLogsByUser", async () => {
      if (limit > 100) {
        limit = 100; // Cap limit at 100
      }
      return this.communityRepository.getAuditLogsByUser(userId, limit, offset);
    });
  }

  async redactUserData(userId: string): Promise<void> {
    return withSpan("redactUserData", async () => {
      // Redact user data from all relevant entities
      await this.communityRepository.redactUserData(userId);

      // Create audit log for the redaction
      await this.createAuditLog(
        userId,
        "redact",
        "user_data",
        userId,
        "User data redacted for DSR compliance",
      );
    });
  }

  // Election methods
  async createElection(
    communityId: string,
    title: string,
    description: string,
    startDate: Date,
    endDate: Date,
    ownerId: string,
  ): Promise<import("../../domain/models/Community").Election> {
    return withSpan("CommunityServiceImpl.createElection", async () => {
      // Validate community exists
      await this.getCommunity(communityId);
      
      const election = await this.communityRepository.createElection({
        communityId,
        title,
        description,
        status: "draft",
        startDate,
        endDate,
      });
      
      return election;
    });
  }

  async getElection(id: string): Promise<import("../../domain/models/Community").Election> {
    return withSpan("CommunityServiceImpl.getElection", async () => {
      const election = await this.communityRepository.getElectionById(id);
      if (!election) {
        throw new Error(`Election with id ${id} not found`);
      }
      return election;
    });
  }

  async updateElection(id: string, updates: Partial<Omit<import("../../domain/models/Community").Election, 'id' | 'createdAt' | 'updatedAt' | 'candidates'>>): Promise<import("../../domain/models/Community").Election> {
    return withSpan("CommunityServiceImpl.updateElection", async () => {
      const election = await this.communityRepository.updateElection(id, updates);
      return election;
    });
  }

  async deleteElection(id: string): Promise<boolean> {
    return withSpan("CommunityServiceImpl.deleteElection", async () => {
      return this.communityRepository.deleteElection(id);
    });
  }

  async addElectionCandidate(electionId: string, userId: string, name: string, description: string): Promise<import("../../domain/models/Community").ElectionCandidate> {
    return withSpan("CommunityServiceImpl.addElectionCandidate", async () => {
      // Validate election exists
      await this.getElection(electionId);
      
      const candidate = await this.communityRepository.addElectionCandidate({
        electionId,
        userId,
        name,
        description,
      });
      
      return candidate;
    });
  }

  async removeElectionCandidate(candidateId: string): Promise<boolean> {
    return withSpan("CommunityServiceImpl.removeElectionCandidate", async () => {
      return this.communityRepository.removeElectionCandidate(candidateId);
    });
  }

  async voteInElection(electionId: string, userId: string, candidateId: string): Promise<import("../../domain/models/Community").ElectionVote> {
    return withSpan("CommunityServiceImpl.voteInElection", async () => {
      // Validate election exists
      const election = await this.getElection(electionId);
      
      // Check if election is active
      const now = new Date();
      if (now < election.startDate || now > election.endDate) {
        throw new Error(`Election is not active for voting`);
      }
      
      // Validate candidate belongs to this election
      const candidates = await this.communityRepository.getElectionResults(electionId);
      if (!candidates.some(c => c.id === candidateId)) {
        throw new Error(`Candidate does not belong to this election`);
      }
      
      const vote = await this.communityRepository.voteInElection({
        electionId,
        userId,
        candidateId,
      });
      
      return vote;
    });
  }

  async getElectionResults(electionId: string): Promise<import("../../domain/models/Community").ElectionCandidate[]> {
    return withSpan("CommunityServiceImpl.getElectionResults", async () => {
      const candidates = await this.communityRepository.getElectionResults(electionId);
      return candidates;
    });
  }

  // Help Circle methods
  async createHelpCircle(
    communityId: string,
    title: string,
    description: string,
    location: { lat: number; lon: number; address?: string },
    radiusMeters: number,
    ownerId: string,
  ): Promise<import("../../domain/models/Community").HelpCircle> {
    return withSpan("CommunityServiceImpl.createHelpCircle", async () => {
      // Validate community exists
      await this.getCommunity(communityId);
      
      const helpCircle = await this.communityRepository.createHelpCircle({
        communityId,
        title,
        description,
        location,
        radiusMeters,
        status: "active",
        ownerId,
      });
      
      return helpCircle;
    });
  }

  async getHelpCircle(id: string): Promise<import("../../domain/models/Community").HelpCircle> {
    return withSpan("CommunityServiceImpl.getHelpCircle", async () => {
      const helpCircle = await this.communityRepository.getHelpCircleById(id);
      if (!helpCircle) {
        throw new Error(`Help circle with id ${id} not found`);
      }
      return helpCircle;
    });
  }

  async updateHelpCircle(id: string, updates: Partial<Omit<import("../../domain/models/Community").HelpCircle, 'id' | 'createdAt' | 'updatedAt'>>): Promise<import("../../domain/models/Community").HelpCircle> {
    return withSpan("CommunityServiceImpl.updateHelpCircle", async () => {
      const helpCircle = await this.communityRepository.updateHelpCircle(id, updates);
      return helpCircle;
    });
  }

  async deleteHelpCircle(id: string): Promise<boolean> {
    return withSpan("CommunityServiceImpl.deleteHelpCircle", async () => {
      return this.communityRepository.deleteHelpCircle(id);
    });
  }

  async requestHelpFromCircle(helpCircleId: string, requesterId: string, message: string): Promise<import("../../domain/models/Community").HelpCircleRequest> {
    return withSpan("CommunityServiceImpl.requestHelpFromCircle", async () => {
      // Validate help circle exists
      await this.getHelpCircle(helpCircleId);
      
      const request = await this.communityRepository.createHelpCircleRequest({
        helpCircleId,
        requesterId,
        message,
        status: "pending",
      });
      
      return request;
    });
  }

  async updateHelpCircleRequest(id: string, updates: Partial<Omit<import("../../domain/models/Community").HelpCircleRequest, 'id' | 'createdAt' | 'helpCircleId' | 'requesterId'>>): Promise<import("../../domain/models/Community").HelpCircleRequest> {
    return withSpan("CommunityServiceImpl.updateHelpCircleRequest", async () => {
      const request = await this.communityRepository.updateHelpCircleRequest(id, updates);
      return request;
    });
  }

  async getHelpCircleRequests(helpCircleId: string): Promise<import("../../domain/models/Community").HelpCircleRequest[]> {
    return withSpan("CommunityServiceImpl.getHelpCircleRequests", async () => {
      const requests = await this.communityRepository.getHelpCircleRequests(helpCircleId, 100, 0);
      return requests;
    });
  }

  // Rotating Interaction Mode methods
  async createRotatingInteractionMode(
    communityId: string,
    mode: 'chat' | 'voice' | 'video' | 'text-only' | 'anonymous',
    startTime: Date,
    endTime: Date,
  ): Promise<import("../../domain/models/Community").RotatingInteractionMode> {
    return withSpan("CommunityServiceImpl.createRotatingInteractionMode", async () => {
      // Validate community exists
      await this.getCommunity(communityId);
      
      const interactionMode = await this.communityRepository.createRotatingInteractionMode({
        communityId,
        mode,
        startTime,
        endTime,
      });
      
      return interactionMode;
    });
  }

  async getActiveInteractionMode(communityId: string): Promise<import("../../domain/models/Community").RotatingInteractionMode | null> {
    return withSpan("CommunityServiceImpl.getActiveInteractionMode", async () => {
      const activeMode = await this.communityRepository.getActiveInteractionMode(communityId);
      return activeMode;
    });
  }

  async getRotatingInteractionModes(communityId: string): Promise<import("../../domain/models/Community").RotatingInteractionMode[]> {
    return withSpan("CommunityServiceImpl.getRotatingInteractionModes", async () => {
      const modes = await this.communityRepository.getRotatingInteractionModes(communityId, 100, 0);
      return modes;
    });
  }

  // Seasonal Theme methods
  async createSeasonalTheme(
    communityId: string,
    name: string,
    description: string,
    themeConfig: any,
    startDate: Date,
    endDate: Date,
  ): Promise<import("../../domain/models/Community").SeasonalTheme> {
    return withSpan("CommunityServiceImpl.createSeasonalTheme", async () => {
      // Validate community exists
      await this.getCommunity(communityId);
      
      const seasonalTheme = await this.communityRepository.createSeasonalTheme({
        communityId,
        name,
        description,
        themeConfig,
        startDate,
        endDate,
      });
      
      return seasonalTheme;
    });
  }

  async getActiveSeasonalTheme(communityId: string): Promise<import("../../domain/models/Community").SeasonalTheme | null> {
    return withSpan("CommunityServiceImpl.getActiveSeasonalTheme", async () => {
      const activeTheme = await this.communityRepository.getActiveSeasonalTheme(communityId);
      return activeTheme;
    });
  }

  async getSeasonalThemes(communityId: string): Promise<import("../../domain/models/Community").SeasonalTheme[]> {
    return withSpan("CommunityServiceImpl.getSeasonalThemes", async () => {
      const themes = await this.communityRepository.getSeasonalThemes(communityId, 100, 0);
      return themes;
    });
  }

  // Surprise Event methods
  async createSurpriseEvent(
    communityId: string,
    title: string,
    description: string,
    eventType: 'flash-chat' | 'flash-game' | 'flash-challenge' | 'flash-giveaway',
    scheduledTime: Date,
    durationMinutes: number,
    location?: { lat: number; lon: number; address?: string },
    radiusMeters?: number,
  ): Promise<import("../../domain/models/Community").SurpriseEvent> {
    return withSpan("CommunityServiceImpl.createSurpriseEvent", async () => {
      // Validate community exists
      await this.getCommunity(communityId);
      
      // If using external events scheduling service, create the event there
      if (this.eventsSchedulingServiceClient) {
        try {
          await this.eventsSchedulingServiceClient.createEvent({
            communityId,
            title,
            description,
            startTime: scheduledTime.toISOString(),
            location: location?.address,
            locationType: location ? "physical" : "virtual",
          });
        } catch (error) {
          console.error("Failed to create event in external service:", error);
          // Continue with local creation even if external service fails
        }
      }
      
      const surpriseEvent = await this.communityRepository.createSurpriseEvent({
        communityId,
        title,
        description,
        eventType,
        scheduledTime,
        durationMinutes,
        location,
        radiusMeters,
        status: "scheduled",
      });
      
      return surpriseEvent;
    });
  }

  async getActiveSurpriseEvents(communityId: string): Promise<import("../../domain/models/Community").SurpriseEvent[]> {
    return withSpan("CommunityServiceImpl.getActiveSurpriseEvents", async () => {
      const events = await this.communityRepository.getActiveSurpriseEvents(communityId, 100, 0);
      return events;
    });
  }

  async getSurpriseEvent(id: string): Promise<import("../../domain/models/Community").SurpriseEvent> {
    return withSpan("CommunityServiceImpl.getSurpriseEvent", async () => {
      const event = await this.communityRepository.getSurpriseEventById(id);
      if (!event) {
        throw new Error(`Surprise event with id ${id} not found`);
      }
      return event;
    });
  }

  async updateSurpriseEvent(id: string, updates: Partial<Omit<import("../../domain/models/Community").SurpriseEvent, 'id' | 'createdAt' | 'updatedAt' | 'communityId'>>): Promise<import("../../domain/models/Community").SurpriseEvent> {
    return withSpan("CommunityServiceImpl.updateSurpriseEvent", async () => {
      const event = await this.communityRepository.updateSurpriseEvent(id, updates);
      return event;
    });
  }

  // Community Feature Drop methods
  async createCommunityFeatureDrop(
    communityId: string,
    title: string,
    description: string,
    featureId: string,
    featureConfig: Record<string, any>,
    testGroupSize: number,
    testDurationDays: number,
  ): Promise<import("../../domain/models/Community").CommunityFeatureDrop> {
    return withSpan("CommunityServiceImpl.createCommunityFeatureDrop", async () => {
      // Validate community exists
      await this.getCommunity(communityId);
      
      const featureDrop = await this.communityRepository.createCommunityFeatureDrop({
        communityId,
        title,
        description,
        featureId,
        featureConfig,
        testGroupSize,
        testDurationDays,
        status: "draft",
      });
      
      return featureDrop;
    });
  }

  async getCommunityFeatureDrop(id: string): Promise<import("../../domain/models/Community").CommunityFeatureDrop> {
    return withSpan("CommunityServiceImpl.getCommunityFeatureDrop", async () => {
      const featureDrop = await this.communityRepository.getCommunityFeatureDropById(id);
      if (!featureDrop) {
        throw new Error(`Community feature drop with id ${id} not found`);
      }
      return featureDrop;
    });
  }

  async getCommunityFeatureDrops(communityId: string): Promise<import("../../domain/models/Community").CommunityFeatureDrop[]> {
    return withSpan("CommunityServiceImpl.getCommunityFeatureDrops", async () => {
      const featureDrops = await this.communityRepository.getCommunityFeatureDrops(communityId, 100, 0);
      return featureDrops;
    });
  }

  async joinFeatureDropTest(featureDropId: string, userId: string): Promise<import("../../domain/models/Community").CommunityFeatureDropParticipant> {
    return withSpan("CommunityServiceImpl.joinFeatureDropTest", async () => {
      // Validate feature drop exists
      await this.getCommunityFeatureDrop(featureDropId);
      
      const participant = await this.communityRepository.joinFeatureDropTest({
        featureDropId,
        userId,
      });
      
      return participant;
    });
  }

  async leaveFeatureDropTest(featureDropId: string, userId: string): Promise<boolean> {
    return withSpan("CommunityServiceImpl.leaveFeatureDropTest", async () => {
      return this.communityRepository.leaveFeatureDropTest(featureDropId, userId);
    });
  }

  async updateFeatureDropParticipant(
    featureDropId: string,
    userId: string,
    feedback?: string,
    rating?: number,
  ): Promise<import("../../domain/models/Community").CommunityFeatureDropParticipant> {
    return withSpan("CommunityServiceImpl.updateFeatureDropParticipant", async () => {
      const updates: Partial<Omit<import("../../domain/models/Community").CommunityFeatureDropParticipant, 'id' | 'joinedAt' | 'featureDropId' | 'userId'>> = {};
      
      if (feedback !== undefined) updates.feedback = feedback;
      if (rating !== undefined) updates.rating = rating;
      
      const participant = await this.communityRepository.updateFeatureDropParticipant(
        featureDropId,
        userId,
        updates
      );
      
      return participant;
    });
  }
}
