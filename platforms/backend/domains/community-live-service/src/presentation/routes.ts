import { FastifyInstance } from "fastify";
import { CommunityController } from "./controllers/CommunityController";
import { CommunityService } from "../application/services/CommunityService";
import { CommunityServiceImpl } from "../application/services/CommunityServiceImpl";
import { PostgresCommunityRepository } from "../infrastructure/repositories/PostgresCommunityRepository";
import { Pool } from "pg";
import {
  verifyToken,
  requireRole,
  requireCommunityOwnership,
  requireCommunityMembership,
  requireCommunityModerator,
} from "./middleware/auth";
import { validateEnv } from "../config/env-schema";
import { UserProfileServiceClient } from "../infrastructure/services/UserProfileServiceClient";
import { AIGatewayClient } from "../infrastructure/services/AIGatewayClient";
import { VideoServiceClient } from "../infrastructure/services/VideoServiceClient";
import { EventsSchedulingServiceClient } from "../infrastructure/services/EventsSchedulingServiceClient";

export async function registerRoutes(
  app: FastifyInstance,
  db: Pool,
  userProfileServiceClient: UserProfileServiceClient,
) {
  // Validate environment variables
  const config = validateEnv();

  // Initialize dependencies
  const communityRepository = new PostgresCommunityRepository(db);
  const aiGatewayClient = new AIGatewayClient(config);
  const videoServiceClient = new VideoServiceClient(config);
  const eventsSchedulingServiceClient = new EventsSchedulingServiceClient(config);
  const communityService: CommunityService = new CommunityServiceImpl(
    communityRepository,
  );
  communityService.setUserProfileServiceClient(userProfileServiceClient);
  communityService.setAIGatewayClient(aiGatewayClient);
  communityService.setVideoServiceClient(videoServiceClient);
  communityService.setEventsSchedulingServiceClient(eventsSchedulingServiceClient);
  const communityController = new CommunityController(communityService);

  // Register authentication middleware
  app.addHook("preHandler", verifyToken(config));

  // Community routes
  app.post(
    "/communities",
    communityController.createCommunity.bind(communityController),
  );
  app.get(
    "/communities",
    communityController.searchCommunities.bind(communityController),
  );
  app.get(
    "/communities/:id",
    communityController.getCommunity.bind(communityController),
  );

  // Routes that require community ownership
  app.patch("/communities/:id", async (request, reply) => {
    // Apply ownership check
    const ownershipCheck = requireCommunityOwnership(communityService);
    await ownershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.updateCommunity(request as any, reply);
  });

  app.delete("/communities/:id", async (request, reply) => {
    // Apply ownership check
    const ownershipCheck = requireCommunityOwnership(communityService);
    await ownershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.deleteCommunity(request as any, reply);
  });

  // Membership routes
  app.post(
    "/communities/:id/join",
    communityController.joinCommunity.bind(communityController),
  );
  app.post(
    "/communities/:id/leave",
    communityController.leaveCommunity.bind(communityController),
  );
  app.get(
    "/communities/:id/members",
    communityController.getCommunityMembers.bind(communityController),
  );

  // Premium community routes
  app.post("/communities/:id/convert-to-premium", async (request, reply) => {
    // Apply ownership check
    const ownershipCheck = requireCommunityOwnership(communityService);
    await ownershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.convertToPremium(request as any, reply);
  });

  app.post(
    "/communities/:id/purchase-membership",
    communityController.purchaseMembership.bind(communityController),
  );

  // Live session routes that require community membership
  app.post("/communities/:id/live/start", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.startLiveSession(request as any, reply);
  });

  app.post("/communities/:id/live/end", async (request, reply) => {
    // Apply moderator check
    const moderatorCheck = requireCommunityModerator(communityService);
    await moderatorCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.endLiveSession(request as any, reply);
  });

  // Video streaming routes that require community membership
  app.post("/communities/:id/video/start", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.startVideoStream(request as any, reply);
  });

  app.post("/communities/:id/video/end", async (request, reply) => {
    // Apply moderator check
    const moderatorCheck = requireCommunityModerator(communityService);
    await moderatorCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.endVideoStream(request as any, reply);
  });

  // Live chat routes that require community membership
  app.post("/communities/:id/live/chat", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.sendChatMessage(request as any, reply);
  });

  app.get("/communities/:id/live/chat", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getChatMessages(request as any, reply);
  });

  // Live session replay route
  app.get("/communities/:id/live/replay", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getLiveSessionReplay(request as any, reply);
  });

  // Audio room routes
  app.post("/communities/:id/audio-rooms", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createAudioRoom(request as any, reply);
  });

  app.post(
    "/communities/:id/audio-rooms/:sessionId/join",
    async (request, reply) => {
      // Apply membership check
      const membershipCheck = requireCommunityMembership(communityService);
      await membershipCheck(request as any, reply);
      if (reply.sent) return; // If reply was sent, don't continue
      return communityController.joinAudioRoom(request as any, reply);
    },
  );

  app.post(
    "/communities/:id/audio-rooms/:sessionId/leave",
    async (request, reply) => {
      // Apply membership check
      const membershipCheck = requireCommunityMembership(communityService);
      await membershipCheck(request as any, reply);
      if (reply.sent) return; // If reply was sent, don't continue
      return communityController.leaveAudioRoom(request as any, reply);
    },
  );

  app.get(
    "/communities/:id/audio-rooms/:sessionId/participants",
    async (request, reply) => {
      // Apply membership check
      const membershipCheck = requireCommunityMembership(communityService);
      await membershipCheck(request as any, reply);
      if (reply.sent) return; // If reply was sent, don't continue
      return communityController.getAudioRoomParticipants(
        request as any,
        reply,
      );
    },
  );

  // Exclusive content routes
  app.post("/communities/:id/exclusive-content", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createExclusiveContent(request as any, reply);
  });

  app.get("/communities/:id/exclusive-content", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getExclusiveContent(request as any, reply);
  });

  // Analytics routes
  app.get("/communities/:id/analytics", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getCommunityAnalytics(request as any, reply);
  });

  app.get("/communities/leaderboard", async (request, reply) => {
    // Apply authentication check
    if (!request.user) {
      reply
        .status(401)
        .send({ code: "UNAUTHORIZED", message: "Authentication required" });
      return;
    }
    return communityController.getCommunityLeaderboard(request as any, reply);
  });

  // Automoderator routes
  app.post("/communities/:id/automoderator/rules", async (request, reply) => {
    // Apply ownership check
    const ownershipCheck = requireCommunityOwnership(communityService);
    await ownershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createAutomoderatorRule(request as any, reply);
  });

  app.get("/communities/:id/automoderator/rules", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getAutomoderatorRules(request as any, reply);
  });

  // Post flair routes
  app.post("/communities/:id/post-flairs", async (request, reply) => {
    // Apply ownership check
    const ownershipCheck = requireCommunityOwnership(communityService);
    await ownershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createPostFlair(request as any, reply);
  });

  app.get("/communities/:id/post-flairs", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getPostFlairs(request as any, reply);
  });

  app.patch("/communities/:id/post-flairs/:flairId", async (request, reply) => {
    // Apply ownership check
    const ownershipCheck = requireCommunityOwnership(communityService);
    await ownershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.updatePostFlair(request as any, reply);
  });

  app.delete(
    "/communities/:id/post-flairs/:flairId",
    async (request, reply) => {
      // Apply ownership check
      const ownershipCheck = requireCommunityOwnership(communityService);
      await ownershipCheck(request as any, reply);
      if (reply.sent) return; // If reply was sent, don't continue
      return communityController.deletePostFlair(request as any, reply);
    },
  );

  // Post routes
  app.post("/communities/:id/posts", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createPost(request as any, reply);
  });

  app.get("/communities/:id/posts", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getPosts(request as any, reply);
  });

  app.get("/communities/:id/posts/exclusive", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getExclusivePosts(request as any, reply);
  });

  app.patch("/communities/:id/posts/:postId", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.updatePost(request as any, reply);
  });

  app.delete("/communities/:id/posts/:postId", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.deletePost(request as any, reply);
  });

  // DSR (Data Subject Rights) support routes
  app.get(
    "/dsr/audit-logs",
    communityController.getAuditLogs.bind(communityController),
  );
  app.post(
    "/dsr/redact",
    communityController.redactUserData.bind(communityController),
  );

  // Election routes
  app.post("/communities/:id/elections", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createElection(request as any, reply);
  });

  app.get("/elections/:id", async (request, reply) => {
    // Apply authentication check
    if (!request.user) {
      reply
        .status(401)
        .send({ code: "UNAUTHORIZED", message: "Authentication required" });
      return;
    }
    return communityController.getElection(request as any, reply);
  });

  app.patch("/elections/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.updateElection(request as any, reply);
  });

  app.delete("/elections/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.deleteElection(request as any, reply);
  });

  app.post("/elections/:id/candidates", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.addElectionCandidate(request as any, reply);
  });

  app.delete("/election-candidates/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.removeElectionCandidate(request as any, reply);
  });

  app.post("/elections/:id/vote", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.voteInElection(request as any, reply);
  });

  app.get("/elections/:id/results", async (request, reply) => {
    // Apply authentication check
    if (!request.user) {
      reply
        .status(401)
        .send({ code: "UNAUTHORIZED", message: "Authentication required" });
      return;
    }
    return communityController.getElectionResults(request as any, reply);
  });

  // Help Circle routes
  app.post("/communities/:id/help-circles", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createHelpCircle(request as any, reply);
  });

  app.get("/help-circles/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getHelpCircle(request as any, reply);
  });

  app.patch("/help-circles/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.updateHelpCircle(request as any, reply);
  });

  app.delete("/help-circles/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.deleteHelpCircle(request as any, reply);
  });

  app.post("/help-circles/:id/requests", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.requestHelpFromCircle(request as any, reply);
  });

  app.patch("/help-circle-requests/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.updateHelpCircleRequest(request as any, reply);
  });

  app.get("/help-circles/:id/requests", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getHelpCircleRequests(request as any, reply);
  });

  // Rotating Interaction Mode routes
  app.post("/communities/:id/interaction-modes", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createRotatingInteractionMode(request as any, reply);
  });

  app.get("/communities/:id/active-interaction-mode", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getActiveInteractionMode(request as any, reply);
  });

  app.get("/communities/:id/interaction-modes", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getRotatingInteractionModes(request as any, reply);
  });

  // Seasonal Theme routes
  app.post("/communities/:id/seasonal-themes", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createSeasonalTheme(request as any, reply);
  });

  app.get("/communities/:id/active-seasonal-theme", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getActiveSeasonalTheme(request as any, reply);
  });

  app.get("/communities/:id/seasonal-themes", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getSeasonalThemes(request as any, reply);
  });

  // Surprise Event routes
  app.post("/communities/:id/surprise-events", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createSurpriseEvent(request as any, reply);
  });

  app.get("/communities/:id/surprise-events", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getActiveSurpriseEvents(request as any, reply);
  });

  app.get("/surprise-events/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getSurpriseEvent(request as any, reply);
  });

  app.patch("/surprise-events/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.updateSurpriseEvent(request as any, reply);
  });

  // Community Feature Drop routes
  app.post("/communities/:id/feature-drops", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.createCommunityFeatureDrop(request as any, reply);
  });

  app.get("/feature-drops/:id", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getCommunityFeatureDrop(request as any, reply);
  });

  app.get("/communities/:id/feature-drops", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.getCommunityFeatureDrops(request as any, reply);
  });

  app.post("/feature-drops/:id/join-test", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.joinFeatureDropTest(request as any, reply);
  });

  app.post("/feature-drops/:id/leave-test", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.leaveFeatureDropTest(request as any, reply);
  });

  app.patch("/feature-drops/:id/participant", async (request, reply) => {
    // Apply membership check
    const membershipCheck = requireCommunityMembership(communityService);
    await membershipCheck(request as any, reply);
    if (reply.sent) return; // If reply was sent, don't continue
    return communityController.updateFeatureDropParticipant(request as any, reply);
  });
}
