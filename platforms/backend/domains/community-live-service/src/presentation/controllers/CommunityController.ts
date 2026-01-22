import { FastifyRequest, FastifyReply } from "fastify";
import {
  CommunityService,
  LiveSessionReplay,
} from "../../application/services/CommunityService";
import {
  incrementActiveLiveSessions,
  decrementActiveLiveSessions,
  incrementChatMessages,
  incrementCommunitiesCreated,
  incrementMembershipsPurchased,
  incrementSubscriptionPaymentSuccess,
  recordCommunityCreationDuration,
  recordCommunitySearchDuration,
  recordLiveSessionStartDuration,
  incrementMembershipOperationErrors,
  incrementLiveArchiveUploadAttempts,
  incrementLiveArchiveUploadFailures,
  incrementLiveChatModerationActions,
  incrementSubscriptionPaymentFailures,
  decrementCommunityRequestSuccessRate,
} from "../middleware/metrics";
import { withSpan } from "../../utils/tracing";

interface CreateCommunityRequest {
  name: string;
  description?: string;
  type: "public" | "private" | "premium";
  joinFee?: number;
  currency?: string;
}

interface UpdateCommunityRequest {
  name?: string;
  description?: string;
  joinFee?: number;
  currency?: string;
  status?: "active" | "inactive" | "archived";
}

interface SendChatMessageRequest {
  message: string;
}

interface CreatePostFlairRequest {
  name: string;
  color: string;
  icon?: string;
}

interface UpdatePostFlairRequest {
  name?: string;
  color?: string;
  icon?: string;
}

interface CreatePostRequest {
  title: string;
  content: string;
  contentType: "text" | "image" | "video";
  flairId?: string;
  isExclusive?: boolean;
}

interface UpdatePostRequest {
  title?: string;
  content?: string;
  contentType?: "text" | "image" | "video";
  flairId?: string;
  isExclusive?: boolean;
}

export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  async createCommunity(
    request: FastifyRequest<{ Body: CreateCommunityRequest }>,
    reply: FastifyReply,
  ) {
    return withSpan("createCommunityController", async () => {
      const startTime = Date.now();
      try {
        // Validate request body
        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create a community",
          });
          return;
        }

        const ownerId = request.user.id;

        // Validate required fields
        if (!request.body.name || request.body.name.trim().length === 0) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community name is required",
          });
          return;
        }

        if (request.body.name.trim().length > 255) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community name must be less than 255 characters",
          });
          return;
        }

        if (
          request.body.description &&
          request.body.description.length > 1000
        ) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community description must be less than 1000 characters",
          });
          return;
        }

        if (
          request.body.type &&
          !["public", "private", "premium"].includes(request.body.type)
        ) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community type must be one of: public, private, premium",
          });
          return;
        }

        if (request.body.joinFee !== undefined && request.body.joinFee < 0) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Join fee must be a positive number",
          });
          return;
        }

        const community = await this.communityService.createCommunity(
          request.body.name,
          request.body.description || "",
          request.body.type,
          request.body.joinFee || 0,
          request.body.currency || "USD",
          ownerId,
        );

        incrementCommunitiesCreated();

        // Record creation duration
        const durationSeconds = (Date.now() - startTime) / 1000;
        recordCommunityCreationDuration(durationSeconds);

        reply.status(201).send(community);
      } catch (error: any) {
        decrementCommunityRequestSuccessRate();
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else if (error.message.includes("KYC2 verified users")) {
          reply.status(403).send({
            code: "FORBIDDEN",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getCommunity(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getCommunityController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const community = await this.communityService.getCommunity(
          request.params.id,
        );
        reply.send(community);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async updateCommunity(
    request: FastifyRequest<{
      Params: { id: string };
      Body: UpdateCommunityRequest;
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("updateCommunityController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to update a community",
          });
          return;
        }

        const community = await this.communityService.updateCommunity(
          request.params.id,
          request.body,
        );
        reply.send(community);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async deleteCommunity(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("deleteCommunityController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to delete a community",
          });
          return;
        }

        const result = await this.communityService.deleteCommunity(
          request.params.id,
        );
        if (result) {
          reply.send({ message: "Community deleted successfully" });
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Community not found",
          });
        }
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async searchCommunities(
    request: FastifyRequest<{
      Querystring: { q?: string; limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("searchCommunitiesController", async () => {
      const startTime = Date.now();
      try {
        const query = request.query.q || "";
        const limit = Math.min(parseInt(request.query.limit || "20"), 100);
        const offset = parseInt(request.query.offset || "0");

        const communities = await this.communityService.searchCommunities(
          query,
          limit,
          offset,
        );

        // Record search duration
        const durationSeconds = (Date.now() - startTime) / 1000;
        recordCommunitySearchDuration(durationSeconds);

        reply.send(communities);
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async joinCommunity(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("joinCommunityController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to join a community",
          });
          return;
        }

        const member = await this.communityService.joinCommunity(
          request.params.id,
          request.user.id,
        );
        reply.status(201).send(member);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else if (error.message.includes("already a member")) {
          reply.status(409).send({
            code: "CONFLICT",
            message: error.message,
          });
        } else if (error.message.includes("purchase membership")) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async leaveCommunity(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("leaveCommunityController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to leave a community",
          });
          return;
        }

        const result = await this.communityService.leaveCommunity(
          request.params.id,
          request.user.id,
        );
        if (result) {
          reply.send({ message: "Successfully left community" });
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Community membership not found",
          });
        }
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async getCommunityMembers(
    request: FastifyRequest<{
      Params: { id: string };
      Querystring: { limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("getCommunityMembersController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const limit = Math.min(parseInt(request.query.limit || "20"), 100);
        const offset = parseInt(request.query.offset || "0");

        const members = await this.communityService.getCommunityMembers(
          request.params.id,
          limit,
          offset,
        );
        reply.send(members);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async convertToPremium(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { joinFee: number; currency: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("convertToPremiumController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        if (request.body.joinFee === undefined || request.body.joinFee <= 0) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Positive join fee is required for premium communities",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message:
              "User must be authenticated to convert a community to premium",
          });
          return;
        }

        const community = await this.communityService.convertToPremium(
          request.params.id,
          request.body.joinFee,
          request.body.currency || "USD",
        );
        reply.send(community);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else if (error.message.includes("KYC2 verified users")) {
          reply.status(403).send({
            code: "FORBIDDEN",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async purchaseMembership(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("purchaseMembershipController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to purchase membership",
          });
          return;
        }

        const transaction = await this.communityService.purchaseMembership(
          request.params.id,
          request.user.id,
        );
        incrementMembershipsPurchased();
        reply.status(201).send(transaction);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else if (error.message.includes("already a member")) {
          reply.status(409).send({
            code: "CONFLICT",
            message: error.message,
          });
        } else if (error.message.includes("premium communities")) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async startLiveSession(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("startLiveSessionController", async () => {
      const startTime = Date.now();
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to start a live session",
          });
          return;
        }

        const session = await this.communityService.startLiveSession(
          request.params.id,
          request.user.id,
        );
        incrementActiveLiveSessions();

        // Record session start duration
        const durationSeconds = (Date.now() - startTime) / 1000;
        recordLiveSessionStartDuration(durationSeconds);

        reply.status(201).send(session);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async endLiveSession(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("endLiveSessionController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Session ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to end a live session",
          });
          return;
        }

        const session = await this.communityService.endLiveSession(
          request.params.id,
        );
        decrementActiveLiveSessions();
        reply.send(session);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getLiveSessions(
    request: FastifyRequest<{
      Params: { id: string };
      Querystring: { limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("getLiveSessionsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const limit = Math.min(parseInt(request.query.limit || "20"), 100);
        const offset = parseInt(request.query.offset || "0");

        const sessions = await this.communityService.getLiveSessions(
          request.params.id,
          limit,
          offset,
        );
        reply.send(sessions);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getActiveLiveSessions(
    request: FastifyRequest<{
      Querystring: { limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("getActiveLiveSessionsController", async () => {
      try {
        const limit = Math.min(parseInt(request.query.limit || "20"), 100);
        const offset = parseInt(request.query.offset || "0");

        const sessions = await this.communityService.getActiveLiveSessions(
          limit,
          offset,
        );
        reply.send(sessions);
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async startVideoStream(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("startVideoStreamController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to start a video stream",
          });
          return;
        }

        const streamSession = await this.communityService.startVideoStream(
          request.params.id,
          request.user.id,
        );
        reply.status(201).send(streamSession);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async endVideoStream(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("endVideoStreamController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Stream session ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to end a video stream",
          });
          return;
        }

        const streamSession = await this.communityService.endVideoStream(
          request.params.id,
        );
        reply.send(streamSession);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getStreamRecording(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getStreamRecordingController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Stream session ID is required",
          });
          return;
        }

        const recording = await this.communityService.getStreamRecording(
          request.params.id,
        );
        if (recording) {
          reply.send(recording);
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Recording not found",
          });
        }
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getLiveSessionReplay(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getLiveSessionReplayController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Session ID is required",
          });
          return;
        }

        const replay = await this.communityService.getLiveSessionReplay(
          request.params.id,
        );
        reply.send(replay);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else if (error.message.includes("recording")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else if (error.message.includes("duration")) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async sendChatMessage(
    request: FastifyRequest<{
      Params: { id: string };
      Body: SendChatMessageRequest;
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("sendChatMessageController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Session ID is required",
          });
          return;
        }

        if (!request.body || !request.body.message) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Message is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to send chat messages",
          });
          return;
        }

        const chat = await this.communityService.sendChatMessage(
          request.params.id,
          request.user.id,
          request.body.message,
        );
        incrementChatMessages();
        reply.status(201).send(chat);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getChatMessages(
    request: FastifyRequest<{
      Params: { id: string };
      Querystring: { limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("getChatMessagesController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Session ID is required",
          });
          return;
        }

        const limit = Math.min(parseInt(request.query.limit || "50"), 100);
        const offset = parseInt(request.query.offset || "0");

        const messages = await this.communityService.getChatMessages(
          request.params.id,
          limit,
          offset,
        );
        reply.send(messages);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async moderateChatMessage(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { flag: boolean };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("moderateChatMessageController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Message ID is required",
          });
          return;
        }

        if (!request.body || request.body.flag === undefined) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Flag status is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to moderate chat messages",
          });
          return;
        }

        const chat = await this.communityService.moderateChatMessage(
          request.params.id,
          request.body.flag,
        );
        incrementLiveChatModerationActions();
        reply.send(chat);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async createAudioRoom(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { name: string; description?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createAudioRoomController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body || !request.body.name) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Audio room name is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create an audio room",
          });
          return;
        }

        const session = await this.communityService.createAudioRoom(
          request.params.id,
          request.body.name,
          request.body.description || "",
        );
        reply.status(201).send(session);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async joinAudioRoom(
    request: FastifyRequest<{ Params: { id: string; sessionId: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("joinAudioRoomController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.params.sessionId) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Session ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to join an audio room",
          });
          return;
        }

        await this.communityService.joinAudioRoom(
          request.params.sessionId,
          request.user.id,
        );
        reply.send({ message: "Successfully joined audio room" });
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async leaveAudioRoom(
    request: FastifyRequest<{ Params: { id: string; sessionId: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("leaveAudioRoomController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.params.sessionId) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Session ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to leave an audio room",
          });
          return;
        }

        await this.communityService.leaveAudioRoom(
          request.params.sessionId,
          request.user.id,
        );
        reply.send({ message: "Successfully left audio room" });
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getAudioRoomParticipants(
    request: FastifyRequest<{ Params: { id: string; sessionId: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getAudioRoomParticipantsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.params.sessionId) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Session ID is required",
          });
          return;
        }

        const participants =
          await this.communityService.getAudioRoomParticipants(
            request.params.sessionId,
          );
        reply.send(participants);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async createExclusiveContent(
    request: FastifyRequest<{
      Params: { id: string };
      Body: {
        title: string;
        content: string;
        contentType: "text" | "image" | "video";
      };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createExclusiveContentController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        if (
          !request.body.title ||
          !request.body.content ||
          !request.body.contentType
        ) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Title, content, and content type are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create exclusive content",
          });
          return;
        }

        const exclusiveContent =
          await this.communityService.createExclusiveContent(
            request.params.id,
            request.body.title,
            request.body.content,
            request.body.contentType,
          );
        reply.status(201).send(exclusiveContent);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getExclusiveContent(
    request: FastifyRequest<{
      Params: { id: string };
      Querystring: { limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("getExclusiveContentController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const limit = Math.min(parseInt(request.query.limit || "20"), 100);
        const offset = parseInt(request.query.offset || "0");

        const content = await this.communityService.getExclusiveContent(
          request.params.id,
          limit,
          offset,
        );
        reply.send(content);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getCommunityAnalytics(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getCommunityAnalyticsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const analytics = await this.communityService.getCommunityAnalytics(
          request.params.id,
        );
        reply.send(analytics);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getCommunityLeaderboard(
    request: FastifyRequest<{ Querystring: { limit?: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getCommunityLeaderboardController", async () => {
      try {
        const limit = Math.min(parseInt(request.query.limit || "10"), 100);

        const leaderboard =
          await this.communityService.getCommunityLeaderboard(limit);
        reply.send(leaderboard);
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async createAutomoderatorRule(
    request: FastifyRequest<{
      Params: { id: string };
      Body: {
        pattern: string;
        action: "flag" | "remove" | "ban";
        severity: number;
      };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createAutomoderatorRuleController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        if (
          !request.body.pattern ||
          !request.body.action ||
          !request.body.severity
        ) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Pattern, action, and severity are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create automoderator rules",
          });
          return;
        }

        const rule = await this.communityService.createAutomoderatorRule(
          request.params.id,
          {
            pattern: request.body.pattern,
            action: request.body.action,
            severity: request.body.severity,
          },
        );
        reply.status(201).send(rule);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getAutomoderatorRules(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getAutomoderatorRulesController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        // Check if user is authenticated
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to get automoderator rules",
          });
          return;
        }

        // Note: Membership check is performed in the middleware
        const rules = await this.communityService.getAutomoderatorRules(
          request.params.id,
        );
        reply.send(rules);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async createPostFlair(
    request: FastifyRequest<{
      Params: { id: string };
      Body: CreatePostFlairRequest;
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createPostFlairController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        if (!request.body.name || !request.body.color) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Name and color are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create post flairs",
          });
          return;
        }

        const flair = await this.communityService.createPostFlair(
          request.params.id,
          request.body.name,
          request.body.color,
          request.body.icon,
        );
        reply.status(201).send(flair);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getPostFlairs(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getPostFlairsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to get post flairs",
          });
          return;
        }

        const flairs = await this.communityService.getPostFlairs(
          request.params.id,
        );
        reply.send(flairs);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async updatePostFlair(
    request: FastifyRequest<{
      Params: { id: string; flairId: string };
      Body: UpdatePostFlairRequest;
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("updatePostFlairController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.params.flairId) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Flair ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to update post flairs",
          });
          return;
        }

        const flair = await this.communityService.updatePostFlair(
          request.params.flairId,
          request.body,
        );
        reply.send(flair);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async deletePostFlair(
    request: FastifyRequest<{ Params: { id: string; flairId: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("deletePostFlairController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.params.flairId) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Flair ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to delete post flairs",
          });
          return;
        }

        const result = await this.communityService.deletePostFlair(
          request.params.flairId,
        );
        if (result) {
          reply.send({ message: "Post flair deleted successfully" });
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Post flair not found",
          });
        }
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async createPost(
    request: FastifyRequest<{
      Params: { id: string };
      Body: CreatePostRequest;
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createPostController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        if (
          !request.body.title ||
          !request.body.content ||
          !request.body.contentType
        ) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Title, content, and content type are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create posts",
          });
          return;
        }

        const post = await this.communityService.createPost(
          request.params.id,
          request.user.id,
          request.body.title,
          request.body.content,
          request.body.contentType,
          request.body.flairId,
          request.body.isExclusive,
        );
        reply.status(201).send(post);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getPosts(
    request: FastifyRequest<{
      Params: { id: string };
      Querystring: { limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("getPostsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const limit = Math.min(parseInt(request.query.limit || "20"), 100);
        const offset = parseInt(request.query.offset || "0");

        const posts = await this.communityService.getPosts(
          request.params.id,
          limit,
          offset,
        );
        reply.send(posts);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getExclusivePosts(
    request: FastifyRequest<{
      Params: { id: string };
      Querystring: { limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("getExclusivePostsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const limit = Math.min(parseInt(request.query.limit || "20"), 100);
        const offset = parseInt(request.query.offset || "0");

        const posts = await this.communityService.getExclusivePosts(
          request.params.id,
          limit,
          offset,
        );
        reply.send(posts);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async updatePost(
    request: FastifyRequest<{
      Params: { id: string; postId: string };
      Body: UpdatePostRequest;
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("updatePostController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.params.postId) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Post ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to update posts",
          });
          return;
        }

        const post = await this.communityService.updatePost(
          request.params.postId,
          request.body,
        );
        reply.send(post);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async deletePost(
    request: FastifyRequest<{ Params: { id: string; postId: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("deletePostController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.params.postId) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Post ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to delete posts",
          });
          return;
        }

        const result = await this.communityService.deletePost(
          request.params.postId,
        );
        if (result) {
          reply.send({ message: "Post deleted successfully" });
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Post not found",
          });
        }
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  // DSR (Data Subject Rights) support methods
  async getAuditLogs(
    request: FastifyRequest<{
      Querystring: { limit?: string; offset?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("getAuditLogsController", async () => {
      try {
        // Check if user is authenticated
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to get audit logs",
          });
          return;
        }

        const userId = request.user.id;
        const limit = Math.min(parseInt(request.query.limit || "20"), 100);
        const offset = parseInt(request.query.offset || "0");

        const auditLogs = await this.communityService.getAuditLogsByUser(
          userId,
          limit,
          offset,
        );
        reply.send(auditLogs);
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async redactUserData(request: FastifyRequest, reply: FastifyReply) {
    return withSpan("redactUserDataController", async () => {
      try {
        // Check if user is authenticated
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to request data redaction",
          });
          return;
        }

        const userId = request.user.id;

        // Perform the data redaction
        await this.communityService.redactUserData(userId);

        reply.status(200).send({
          message: "User data redaction request submitted successfully",
        });
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  // Election methods
  async createElection(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { title: string; description: string; startDate: string; endDate: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createElectionController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body || !request.body.title || !request.body.description || !request.body.startDate || !request.body.endDate) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Title, description, start date, and end date are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create an election",
          });
          return;
        }

        const election = await this.communityService.createElection(
          request.params.id,
          request.body.title,
          request.body.description,
          new Date(request.body.startDate),
          new Date(request.body.endDate),
          request.user.id,
        );
        reply.status(201).send(election);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getElection(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getElectionController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Election ID is required",
          });
          return;
        }

        const election = await this.communityService.getElection(
          request.params.id,
        );
        reply.send(election);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async updateElection(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { title?: string; description?: string; status?: string; startDate?: string; endDate?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("updateElectionController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Election ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to update an election",
          });
          return;
        }

        const election = await this.communityService.updateElection(
          request.params.id,
          request.body,
        );
        reply.send(election);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async deleteElection(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("deleteElectionController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Election ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to delete an election",
          });
          return;
        }

        const result = await this.communityService.deleteElection(
          request.params.id,
        );
        if (result) {
          reply.send({ message: "Election deleted successfully" });
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Election not found",
          });
        }
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async addElectionCandidate(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { userId: string; name: string; description: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("addElectionCandidateController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Election ID is required",
          });
          return;
        }

        if (!request.body || !request.body.userId || !request.body.name || !request.body.description) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "User ID, name, and description are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to add election candidate",
          });
          return;
        }

        const candidate = await this.communityService.addElectionCandidate(
          request.params.id,
          request.body.userId,
          request.body.name,
          request.body.description,
        );
        reply.status(201).send(candidate);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async removeElectionCandidate(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("removeElectionCandidateController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Candidate ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to remove election candidate",
          });
          return;
        }

        const result = await this.communityService.removeElectionCandidate(
          request.params.id,
        );
        if (result) {
          reply.send({ message: "Election candidate removed successfully" });
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Election candidate not found",
          });
        }
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async voteInElection(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { candidateId: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("voteInElectionController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Election ID is required",
          });
          return;
        }

        if (!request.body || !request.body.candidateId) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Candidate ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to vote in election",
          });
          return;
        }

        const vote = await this.communityService.voteInElection(
          request.params.id,
          request.user.id,
          request.body.candidateId,
        );
        reply.status(201).send(vote);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getElectionResults(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getElectionResultsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Election ID is required",
          });
          return;
        }

        const candidates = await this.communityService.getElectionResults(
          request.params.id,
        );
        reply.send(candidates);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  // Help Circle methods
  async createHelpCircle(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { title: string; description: string; location: { lat: number; lon: number; address?: string }; radiusMeters: number };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createHelpCircleController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body || !request.body.title || !request.body.description || !request.body.location || !request.body.radiusMeters) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Title, description, location, and radius are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create a help circle",
          });
          return;
        }

        const helpCircle = await this.communityService.createHelpCircle(
          request.params.id,
          request.body.title,
          request.body.description,
          request.body.location,
          request.body.radiusMeters,
          request.user.id,
        );
        reply.status(201).send(helpCircle);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getHelpCircle(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getHelpCircleController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Help circle ID is required",
          });
          return;
        }

        const helpCircle = await this.communityService.getHelpCircle(
          request.params.id,
        );
        reply.send(helpCircle);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async updateHelpCircle(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { title?: string; description?: string; location?: { lat: number; lon: number; address?: string }; radiusMeters?: number; status?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("updateHelpCircleController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Help circle ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to update a help circle",
          });
          return;
        }

        const helpCircle = await this.communityService.updateHelpCircle(
          request.params.id,
          request.body,
        );
        reply.send(helpCircle);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async deleteHelpCircle(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("deleteHelpCircleController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Help circle ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to delete a help circle",
          });
          return;
        }

        const result = await this.communityService.deleteHelpCircle(
          request.params.id,
        );
        if (result) {
          reply.send({ message: "Help circle deleted successfully" });
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Help circle not found",
          });
        }
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async requestHelpFromCircle(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { message: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("requestHelpFromCircleController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Help circle ID is required",
          });
          return;
        }

        if (!request.body || !request.body.message) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Message is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to request help",
          });
          return;
        }

        const requestHelp = await this.communityService.requestHelpFromCircle(
          request.params.id,
          request.user.id,
          request.body.message,
        );
        reply.status(201).send(requestHelp);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async updateHelpCircleRequest(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { status?: string; message?: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("updateHelpCircleRequestController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Help circle request ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to update help circle request",
          });
          return;
        }

        const updatedRequest = await this.communityService.updateHelpCircleRequest(
          request.params.id,
          request.body,
        );
        reply.send(updatedRequest);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getHelpCircleRequests(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getHelpCircleRequestsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Help circle ID is required",
          });
          return;
        }

        const requests = await this.communityService.getHelpCircleRequests(
          request.params.id,
        );
        reply.send(requests);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  // Rotating Interaction Mode methods
  async createRotatingInteractionMode(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { mode: string; startTime: string; endTime: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createRotatingInteractionModeController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body || !request.body.mode || !request.body.startTime || !request.body.endTime) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Mode, start time, and end time are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create rotating interaction mode",
          });
          return;
        }

        const mode = await this.communityService.createRotatingInteractionMode(
          request.params.id,
          request.body.mode as any,
          new Date(request.body.startTime),
          new Date(request.body.endTime),
        );
        reply.status(201).send(mode);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getActiveInteractionMode(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getActiveInteractionModeController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const mode = await this.communityService.getActiveInteractionMode(
          request.params.id,
        );
        reply.send(mode);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getRotatingInteractionModes(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getRotatingInteractionModesController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const modes = await this.communityService.getRotatingInteractionModes(
          request.params.id,
        );
        reply.send(modes);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  // Seasonal Theme methods
  async createSeasonalTheme(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { name: string; description: string; themeConfig: any; startDate: string; endDate: string };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createSeasonalThemeController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body || !request.body.name || !request.body.description || !request.body.themeConfig || !request.body.startDate || !request.body.endDate) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Name, description, theme config, start date, and end date are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create seasonal theme",
          });
          return;
        }

        const theme = await this.communityService.createSeasonalTheme(
          request.params.id,
          request.body.name,
          request.body.description,
          request.body.themeConfig,
          new Date(request.body.startDate),
          new Date(request.body.endDate),
        );
        reply.status(201).send(theme);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getActiveSeasonalTheme(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getActiveSeasonalThemeController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const theme = await this.communityService.getActiveSeasonalTheme(
          request.params.id,
        );
        reply.send(theme);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getSeasonalThemes(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getSeasonalThemesController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const themes = await this.communityService.getSeasonalThemes(
          request.params.id,
        );
        reply.send(themes);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  // Surprise Event methods
  async createSurpriseEvent(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { title: string; description: string; eventType: string; scheduledTime: string; durationMinutes: number; location?: { lat: number; lon: number; address?: string }; radiusMeters?: number };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createSurpriseEventController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body || !request.body.title || !request.body.description || !request.body.eventType || !request.body.scheduledTime || !request.body.durationMinutes) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Title, description, event type, scheduled time, and duration are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create surprise event",
          });
          return;
        }

        const event = await this.communityService.createSurpriseEvent(
          request.params.id,
          request.body.title,
          request.body.description,
          request.body.eventType as any,
          new Date(request.body.scheduledTime),
          request.body.durationMinutes,
          request.body.location,
          request.body.radiusMeters,
        );
        reply.status(201).send(event);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getActiveSurpriseEvents(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getActiveSurpriseEventsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const events = await this.communityService.getActiveSurpriseEvents(
          request.params.id,
        );
        reply.send(events);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getSurpriseEvent(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getSurpriseEventController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Surprise event ID is required",
          });
          return;
        }

        const event = await this.communityService.getSurpriseEvent(
          request.params.id,
        );
        reply.send(event);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async updateSurpriseEvent(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { title?: string; description?: string; eventType?: string; scheduledTime?: string; durationMinutes?: number; status?: string; location?: { lat: number; lon: number; address?: string }; radiusMeters?: number };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("updateSurpriseEventController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Surprise event ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to update surprise event",
          });
          return;
        }

        const event = await this.communityService.updateSurpriseEvent(
          request.params.id,
          request.body,
        );
        reply.send(event);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  // Community Feature Drop methods
  async createCommunityFeatureDrop(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { title: string; description: string; featureId: string; featureConfig: any; testGroupSize: number; testDurationDays: number };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("createCommunityFeatureDropController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        if (!request.body || !request.body.title || !request.body.description || !request.body.featureId || !request.body.featureConfig || request.body.testGroupSize === undefined || request.body.testDurationDays === undefined) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Title, description, feature ID, feature config, test group size, and test duration days are required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to create community feature drop",
          });
          return;
        }

        const featureDrop = await this.communityService.createCommunityFeatureDrop(
          request.params.id,
          request.body.title,
          request.body.description,
          request.body.featureId,
          request.body.featureConfig,
          request.body.testGroupSize,
          request.body.testDurationDays,
        );
        reply.status(201).send(featureDrop);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async getCommunityFeatureDrop(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getCommunityFeatureDropController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community feature drop ID is required",
          });
          return;
        }

        const featureDrop = await this.communityService.getCommunityFeatureDrop(
          request.params.id,
        );
        reply.send(featureDrop);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async getCommunityFeatureDrops(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("getCommunityFeatureDropsController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community ID is required",
          });
          return;
        }

        const featureDrops = await this.communityService.getCommunityFeatureDrops(
          request.params.id,
        );
        reply.send(featureDrops);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(500).send({
            code: "INTERNAL_ERROR",
            message: error.message,
          });
        }
      }
    });
  }

  async joinFeatureDropTest(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("joinFeatureDropTestController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community feature drop ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to join feature drop test",
          });
          return;
        }

        const participant = await this.communityService.joinFeatureDropTest(
          request.params.id,
          request.user.id,
        );
        reply.status(201).send(participant);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }

  async leaveFeatureDropTest(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    return withSpan("leaveFeatureDropTestController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community feature drop ID is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to leave feature drop test",
          });
          return;
        }

        const result = await this.communityService.leaveFeatureDropTest(
          request.params.id,
          request.user.id,
        );
        if (result) {
          reply.send({ message: "Left feature drop test successfully" });
        } else {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: "Feature drop test not found or user not participating",
          });
        }
      } catch (error: any) {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: error.message,
        });
      }
    });
  }

  async updateFeatureDropParticipant(
    request: FastifyRequest<{
      Params: { id: string };
      Body: { feedback?: string; rating?: number };
    }>,
    reply: FastifyReply,
  ) {
    return withSpan("updateFeatureDropParticipantController", async () => {
      try {
        if (!request.params.id) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Community feature drop ID is required",
          });
          return;
        }

        if (!request.body) {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: "Request body is required",
          });
          return;
        }

        // Get the user ID from the authenticated user
        if (!request.user) {
          reply.status(401).send({
            code: "UNAUTHORIZED",
            message: "User must be authenticated to update feature drop participant",
          });
          return;
        }

        const participant = await this.communityService.updateFeatureDropParticipant(
          request.params.id,
          request.user.id,
          request.body.feedback,
          request.body.rating,
        );
        reply.send(participant);
      } catch (error: any) {
        if (error.message.includes("not found")) {
          reply.status(404).send({
            code: "NOT_FOUND",
            message: error.message,
          });
        } else {
          reply.status(400).send({
            code: "INVALID_REQUEST",
            message: error.message,
          });
        }
      }
    });
  }
}
