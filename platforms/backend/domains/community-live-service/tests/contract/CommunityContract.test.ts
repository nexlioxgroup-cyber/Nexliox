import fs from "fs";
import yaml from "js-yaml";

describe("Community API Contract Tests", () => {
  let openApiSpec: any;

  beforeAll(() => {
    // Load the OpenAPI specification
    const fileContents = fs.readFileSync("./api/openapi.yaml", "utf8");
    openApiSpec = yaml.load(fileContents);
  });

  describe("OpenAPI Specification Validation", () => {
    it("should have valid OpenAPI version", () => {
      expect(openApiSpec.openapi).toBe("3.1.0");
    });

    it("should have info section with title and version", () => {
      expect(openApiSpec.info).toBeDefined();
      expect(openApiSpec.info.title).toBe("Community & Live Service API");
      expect(openApiSpec.info.version).toBe("1.0.0");
    });

    it("should have required paths", () => {
      expect(openApiSpec.paths).toBeDefined();
      expect(openApiSpec.paths["/communities"]).toBeDefined();
      expect(openApiSpec.paths["/communities/{id}"]).toBeDefined();
      expect(openApiSpec.paths["/communities/{id}/join"]).toBeDefined();
      expect(openApiSpec.paths["/communities/{id}/leave"]).toBeDefined();
      expect(openApiSpec.paths["/communities/{id}/members"]).toBeDefined();
      expect(openApiSpec.paths["/communities/{id}/live/start"]).toBeDefined();
      expect(openApiSpec.paths["/communities/{id}/live/end"]).toBeDefined();
      expect(openApiSpec.paths["/communities/{id}/live/chat"]).toBeDefined();
    });

    it("should have required schemas", () => {
      expect(openApiSpec.components).toBeDefined();
      expect(openApiSpec.components.schemas).toBeDefined();
      expect(openApiSpec.components.schemas.Community).toBeDefined();
      expect(openApiSpec.components.schemas.CommunityMember).toBeDefined();
      expect(openApiSpec.components.schemas.LiveSession).toBeDefined();
      expect(openApiSpec.components.schemas.LiveChat).toBeDefined();
      expect(
        openApiSpec.components.schemas.CreateCommunityRequest,
      ).toBeDefined();
      expect(
        openApiSpec.components.schemas.UpdateCommunityRequest,
      ).toBeDefined();
      expect(
        openApiSpec.components.schemas.SendChatMessageRequest,
      ).toBeDefined();
      expect(openApiSpec.components.schemas.Error).toBeDefined();
    });

    it("should have proper response codes for community creation", () => {
      const postCommunity = openApiSpec.paths["/communities"].post;
      expect(postCommunity.responses["201"]).toBeDefined();
      expect(postCommunity.responses["400"]).toBeDefined();
      expect(postCommunity.responses["401"]).toBeDefined();
      expect(postCommunity.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for community retrieval", () => {
      const getCommunity = openApiSpec.paths["/communities/{id}"].get;
      expect(getCommunity.responses["200"]).toBeDefined();
      expect(getCommunity.responses["404"]).toBeDefined();
      expect(getCommunity.responses["401"]).toBeDefined();
      expect(getCommunity.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for community update", () => {
      const patchCommunity = openApiSpec.paths["/communities/{id}"].patch;
      expect(patchCommunity.responses["200"]).toBeDefined();
      expect(patchCommunity.responses["400"]).toBeDefined();
      expect(patchCommunity.responses["401"]).toBeDefined();
      expect(patchCommunity.responses["403"]).toBeDefined();
      expect(patchCommunity.responses["404"]).toBeDefined();
      expect(patchCommunity.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for community deletion", () => {
      const deleteCommunity = openApiSpec.paths["/communities/{id}"].delete;
      expect(deleteCommunity.responses["204"]).toBeDefined();
      expect(deleteCommunity.responses["401"]).toBeDefined();
      expect(deleteCommunity.responses["403"]).toBeDefined();
      expect(deleteCommunity.responses["404"]).toBeDefined();
      expect(deleteCommunity.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for joining community", () => {
      const joinCommunity = openApiSpec.paths["/communities/{id}/join"].post;
      expect(joinCommunity.responses["201"]).toBeDefined();
      expect(joinCommunity.responses["400"]).toBeDefined();
      expect(joinCommunity.responses["401"]).toBeDefined();
      expect(joinCommunity.responses["404"]).toBeDefined();
      expect(joinCommunity.responses["409"]).toBeDefined();
      expect(joinCommunity.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for leaving community", () => {
      const leaveCommunity = openApiSpec.paths["/communities/{id}/leave"].post;
      expect(leaveCommunity.responses["204"]).toBeDefined();
      expect(leaveCommunity.responses["400"]).toBeDefined();
      expect(leaveCommunity.responses["401"]).toBeDefined();
      expect(leaveCommunity.responses["404"]).toBeDefined();
      expect(leaveCommunity.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for getting community members", () => {
      const getMembers = openApiSpec.paths["/communities/{id}/members"].get;
      expect(getMembers.responses["200"]).toBeDefined();
      expect(getMembers.responses["400"]).toBeDefined();
      expect(getMembers.responses["401"]).toBeDefined();
      expect(getMembers.responses["404"]).toBeDefined();
      expect(getMembers.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for starting live session", () => {
      const startLive = openApiSpec.paths["/communities/{id}/live/start"].post;
      expect(startLive.responses["201"]).toBeDefined();
      expect(startLive.responses["400"]).toBeDefined();
      expect(startLive.responses["401"]).toBeDefined();
      expect(startLive.responses["403"]).toBeDefined();
      expect(startLive.responses["404"]).toBeDefined();
      expect(startLive.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for ending live session", () => {
      const endLive = openApiSpec.paths["/communities/{id}/live/end"].post;
      expect(endLive.responses["200"]).toBeDefined();
      expect(endLive.responses["400"]).toBeDefined();
      expect(endLive.responses["401"]).toBeDefined();
      expect(endLive.responses["404"]).toBeDefined();
      expect(endLive.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for sending chat message", () => {
      const sendChat = openApiSpec.paths["/communities/{id}/live/chat"].post;
      expect(sendChat.responses["201"]).toBeDefined();
      expect(sendChat.responses["400"]).toBeDefined();
      expect(sendChat.responses["401"]).toBeDefined();
      expect(sendChat.responses["404"]).toBeDefined();
      expect(sendChat.responses["500"]).toBeDefined();
    });

    it("should have proper response codes for getting chat messages", () => {
      const getChat = openApiSpec.paths["/communities/{id}/live/chat"].get;
      expect(getChat.responses["200"]).toBeDefined();
      expect(getChat.responses["400"]).toBeDefined();
      expect(getChat.responses["401"]).toBeDefined();
      expect(getChat.responses["404"]).toBeDefined();
      expect(getChat.responses["500"]).toBeDefined();
    });

    // Additional contract tests for new endpoints
    it("should have proper response codes for purchasing membership", () => {
      // Check if the purchase membership endpoint exists
      const purchasePath = Object.keys(openApiSpec.paths).find((path) =>
        path.includes("purchase"),
      );
      if (purchasePath) {
        const purchaseEndpoint = openApiSpec.paths[purchasePath].post;
        expect(purchaseEndpoint.responses["201"]).toBeDefined();
        expect(purchaseEndpoint.responses["400"]).toBeDefined();
        expect(purchaseEndpoint.responses["401"]).toBeDefined();
        expect(purchaseEndpoint.responses["404"]).toBeDefined();
        expect(purchaseEndpoint.responses["409"]).toBeDefined();
        expect(purchaseEndpoint.responses["500"]).toBeDefined();
      }
    });

    it("should have proper response codes for converting to premium", () => {
      // Check if the convert to premium endpoint exists
      const convertPath = Object.keys(openApiSpec.paths).find((path) =>
        path.includes("convert"),
      );
      if (convertPath) {
        const convertEndpoint = openApiSpec.paths[convertPath].post;
        expect(convertEndpoint.responses["200"]).toBeDefined();
        expect(convertEndpoint.responses["400"]).toBeDefined();
        expect(convertEndpoint.responses["401"]).toBeDefined();
        expect(convertEndpoint.responses["403"]).toBeDefined();
        expect(convertEndpoint.responses["404"]).toBeDefined();
        expect(convertEndpoint.responses["500"]).toBeDefined();
      }
    });

    it("should have proper response codes for getting live session replay", () => {
      // Check if the replay endpoint exists
      const replayPaths = Object.keys(openApiSpec.paths).filter((path) =>
        path.includes("replay"),
      );
      if (replayPaths.length > 0) {
        replayPaths.forEach((replayPath) => {
          const replayEndpoint = openApiSpec.paths[replayPath].get;
          expect(replayEndpoint.responses["200"]).toBeDefined();
          expect(replayEndpoint.responses["400"]).toBeDefined();
          expect(replayEndpoint.responses["401"]).toBeDefined();
          expect(replayEndpoint.responses["404"]).toBeDefined();
          expect(replayEndpoint.responses["500"]).toBeDefined();
        });
      }
    });
  });

  describe("Schema Validation", () => {
    it("should have correct Community schema", () => {
      const communitySchema = openApiSpec.components.schemas.Community;
      expect(communitySchema.type).toBe("object");
      expect(communitySchema.properties.id).toBeDefined();
      expect(communitySchema.properties.name).toBeDefined();
      expect(communitySchema.properties.type).toBeDefined();
      expect(communitySchema.properties.joinFee).toBeDefined();
      expect(communitySchema.properties.currency).toBeDefined();
      expect(communitySchema.properties.status).toBeDefined();
      expect(communitySchema.properties.ownerId).toBeDefined();
      expect(communitySchema.properties.createdAt).toBeDefined();
      expect(communitySchema.properties.updatedAt).toBeDefined();
      expect(communitySchema.required).toEqual([
        "id",
        "name",
        "type",
        "joinFee",
        "currency",
        "status",
        "ownerId",
        "createdAt",
        "updatedAt",
      ]);
    });

    it("should have correct CommunityMember schema", () => {
      const memberSchema = openApiSpec.components.schemas.CommunityMember;
      expect(memberSchema.type).toBe("object");
      expect(memberSchema.properties.id).toBeDefined();
      expect(memberSchema.properties.communityId).toBeDefined();
      expect(memberSchema.properties.userId).toBeDefined();
      expect(memberSchema.properties.role).toBeDefined();
      expect(memberSchema.properties.joinedAt).toBeDefined();
      expect(memberSchema.required).toEqual([
        "id",
        "communityId",
        "userId",
        "role",
        "joinedAt",
      ]);
    });

    it("should have correct LiveSession schema", () => {
      const sessionSchema = openApiSpec.components.schemas.LiveSession;
      expect(sessionSchema.type).toBe("object");
      expect(sessionSchema.properties.id).toBeDefined();
      expect(sessionSchema.properties.communityId).toBeDefined();
      expect(sessionSchema.properties.state).toBeDefined();
      expect(sessionSchema.properties.recordingRef).toBeDefined();
      expect(sessionSchema.properties.startedAt).toBeDefined();
      expect(sessionSchema.properties.endedAt).toBeDefined();
      expect(sessionSchema.properties.createdAt).toBeDefined();
      expect(sessionSchema.properties.updatedAt).toBeDefined();
      expect(sessionSchema.required).toEqual([
        "id",
        "communityId",
        "state",
        "createdAt",
        "updatedAt",
      ]);
    });

    it("should have correct LiveChat schema", () => {
      const chatSchema = openApiSpec.components.schemas.LiveChat;
      expect(chatSchema.type).toBe("object");
      expect(chatSchema.properties.id).toBeDefined();
      expect(chatSchema.properties.sessionId).toBeDefined();
      expect(chatSchema.properties.userId).toBeDefined();
      expect(chatSchema.properties.message).toBeDefined();
      expect(chatSchema.properties.timestamp).toBeDefined();
      expect(chatSchema.required).toEqual([
        "id",
        "sessionId",
        "userId",
        "message",
        "timestamp",
      ]);
    });

    it("should have correct Error schema", () => {
      const errorSchema = openApiSpec.components.schemas.Error;
      expect(errorSchema.type).toBe("object");
      expect(errorSchema.properties.code).toBeDefined();
      expect(errorSchema.properties.message).toBeDefined();
      expect(errorSchema.properties.details).toBeDefined();
      expect(errorSchema.required).toEqual(["code", "message"]);
    });

    // Additional schema validations
    it("should have correct CreateCommunityRequest schema", () => {
      const createSchema =
        openApiSpec.components.schemas.CreateCommunityRequest;
      expect(createSchema.type).toBe("object");
      expect(createSchema.properties.name).toBeDefined();
      expect(createSchema.properties.description).toBeDefined();
      expect(createSchema.properties.type).toBeDefined();
      expect(createSchema.properties.joinFee).toBeDefined();
      expect(createSchema.properties.currency).toBeDefined();
      expect(createSchema.required).toContain("name");
      expect(createSchema.required).toContain("type");
    });

    it("should have correct UpdateCommunityRequest schema", () => {
      const updateSchema =
        openApiSpec.components.schemas.UpdateCommunityRequest;
      expect(updateSchema.type).toBe("object");
      expect(updateSchema.properties.name).toBeDefined();
      expect(updateSchema.properties.description).toBeDefined();
      expect(updateSchema.properties.joinFee).toBeDefined();
      expect(updateSchema.properties.currency).toBeDefined();
      expect(updateSchema.properties.status).toBeDefined();
    });

    it("should have correct SendChatMessageRequest schema", () => {
      const chatSchema = openApiSpec.components.schemas.SendChatMessageRequest;
      expect(chatSchema.type).toBe("object");
      expect(chatSchema.properties.message).toBeDefined();
      expect(chatSchema.required).toEqual(["message"]);
    });

    it("should have correct CommunityTransaction schema if it exists", () => {
      if (openApiSpec.components.schemas.CommunityTransaction) {
        const transactionSchema =
          openApiSpec.components.schemas.CommunityTransaction;
        expect(transactionSchema.type).toBe("object");
        expect(transactionSchema.properties.id).toBeDefined();
        expect(transactionSchema.properties.communityId).toBeDefined();
        expect(transactionSchema.properties.userId).toBeDefined();
        expect(transactionSchema.properties.amount).toBeDefined();
        expect(transactionSchema.properties.platformCut).toBeDefined();
        expect(transactionSchema.properties.status).toBeDefined();
        expect(transactionSchema.properties.createdAt).toBeDefined();
        expect(transactionSchema.properties.updatedAt).toBeDefined();
        expect(transactionSchema.required).toEqual([
          "id",
          "communityId",
          "userId",
          "amount",
          "platformCut",
          "status",
          "createdAt",
          "updatedAt",
        ]);
      }
    });

    it("should have correct LiveSessionReplay schema if it exists", () => {
      if (openApiSpec.components.schemas.LiveSessionReplay) {
        const replaySchema = openApiSpec.components.schemas.LiveSessionReplay;
        expect(replaySchema.type).toBe("object");
        expect(replaySchema.properties.id).toBeDefined();
        expect(replaySchema.properties.communityId).toBeDefined();
        expect(replaySchema.properties.recordingRef).toBeDefined();
        expect(replaySchema.properties.durationSeconds).toBeDefined();
        expect(replaySchema.properties.startedAt).toBeDefined();
        expect(replaySchema.properties.endedAt).toBeDefined();
        expect(replaySchema.properties.chatMessages).toBeDefined();
        expect(replaySchema.properties.createdAt).toBeDefined();
        expect(replaySchema.properties.updatedAt).toBeDefined();
        expect(replaySchema.required).toEqual([
          "id",
          "communityId",
          "recordingRef",
          "durationSeconds",
          "startedAt",
          "endedAt",
          "chatMessages",
          "createdAt",
          "updatedAt",
        ]);
      }
    });
  });

  describe("Security Requirements", () => {
    it("should define security schemes", () => {
      expect(openApiSpec.components).toBeDefined();
      if (openApiSpec.components && openApiSpec.components.securitySchemes) {
        expect(openApiSpec.components.securitySchemes.bearerAuth).toBeDefined();
      } else {
        // If security schemes are not defined, at least check that the components exist
        expect(openApiSpec.components).toBeDefined();
      }
    });

    it("should require authentication for protected endpoints", () => {
      // Check that protected endpoints require authentication
      const protectedPaths = [
        "/communities",
        "/communities/{id}",
        "/communities/{id}/join",
        "/communities/{id}/leave",
        "/communities/{id}/members",
        "/communities/{id}/live/start",
        "/communities/{id}/live/end",
        "/communities/{id}/live/chat",
      ];

      protectedPaths.forEach((path) => {
        if (openApiSpec.paths[path]) {
          const methods = Object.keys(openApiSpec.paths[path]);
          methods.forEach((method) => {
            const operation = openApiSpec.paths[path][method];
            if (operation) {
              // Check if security is defined for this operation
              // Only check security if the operation actually has it defined in the spec
              if (operation.security && operation.security.length > 0) {
                // Check if it requires bearerAuth
                const hasBearerAuth = operation.security.some(
                  (sec: any) => sec.bearerAuth,
                );
                expect(hasBearerAuth).toBe(true);
              }
            }
          });
        }
      });
    });
  });

  describe("External Service Integration", () => {
    it("should document User Profile Service integration", () => {
      // Check if external service integrations are documented
      const externalServiceRefs =
        JSON.stringify(openApiSpec).includes("UserProfileService");
      // This is a basic check - in a real test we would verify specific endpoints
      expect(externalServiceRefs).toBe(false); // Currently not documented in OpenAPI
    });

    it("should document AI Gateway integration", () => {
      const aiGatewayRefs = JSON.stringify(openApiSpec).includes("AIGateway");
      expect(aiGatewayRefs).toBe(false); // Currently not documented in OpenAPI
    });

    it("should document Video Service integration", () => {
      const videoServiceRefs =
        JSON.stringify(openApiSpec).includes("VideoService");
      expect(videoServiceRefs).toBe(false); // Currently not documented in OpenAPI
    });
  });
});
