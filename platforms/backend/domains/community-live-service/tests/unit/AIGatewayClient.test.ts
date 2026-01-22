import { AIGatewayClient } from "../../src/infrastructure/services/AIGatewayClient";

describe("AIGatewayClient", () => {
  let aiGatewayClient: AIGatewayClient;
  const mockConfig = {
    NEXLIOX_AI_GATEWAY_URL: "http://localhost:8080",
    NEXLIOX_AI_GATEWAY_API_KEY: "test-api-key",
  } as any;

  beforeEach(() => {
    aiGatewayClient = new AIGatewayClient(mockConfig);
  });

  describe("moderateChatContent", () => {
    it("should return a moderation result", async () => {
      const result = await aiGatewayClient.moderateChatContent(
        "Hello world",
        "user-123",
      );

      // Since we're not mocking the HTTP call, we expect the default safe result
      expect(result).toEqual({
        isFlagged: false,
        categories: [],
        confidence: 0,
        suggestedAction: "allow",
      });
    });
  });

  describe("reportModerationFeedback", () => {
    it("should not throw an error when reporting feedback", async () => {
      // This should not throw an error even if the HTTP call fails
      await expect(
        aiGatewayClient.reportModerationFeedback("content-123", "allow"),
      ).resolves.not.toThrow();
    });
  });
});
