import { SpamDetectionService, SpamDetectionResult } from "../../src/application/services/SpamDetectionService";

describe("SpamDetectionService", () => {
  let spamDetectionService: SpamDetectionService;

  beforeEach(() => {
    jest.useFakeTimers();
    spamDetectionService = new SpamDetectionService();
  });

  afterEach(() => {
    jest.useRealTimers();
    // Clear maps to avoid test interference
    (spamDetectionService as any).messageCountMap.clear();
    (spamDetectionService as any).muteMap.clear();
  });

  describe("isUserMuted", () => {
    it("should return false for non-muted user", () => {
      const result = spamDetectionService.isUserMuted("user123");
      expect(result).toBe(false);
    });

    it("should return true for muted user", () => {
      // Manually mute a user
      const futureTime = Date.now() + 3600000; // 1 hour in future
      (spamDetectionService as any).muteMap.set("user123", futureTime);

      const result = spamDetectionService.isUserMuted("user123");
      expect(result).toBe(true);
    });

    it("should automatically unmute user when mute period expires", () => {
      // Mute user with short expiration
      const pastTime = Date.now() - 1000; // 1 second in past
      (spamDetectionService as any).muteMap.set("user123", pastTime);

      const result = spamDetectionService.isUserMuted("user123");
      expect(result).toBe(false);
      
      // Verify user was removed from mute map
      expect((spamDetectionService as any).muteMap.has("user123")).toBe(false);
    });
  });

  describe("detectSpam", () => {
    const userId = "user123";
    const conversationId = "conv123";

    it("should detect user is muted and return spam result", async () => {
      // Mute the user
      const futureTime = Date.now() + 3600000; // 1 hour in future
      (spamDetectionService as any).muteMap.set(userId, futureTime);

      const result = await spamDetectionService.detectSpam(
        userId,
        "Hello world",
        conversationId
      );

      expect(result.isSpam).toBe(true);
      expect(result.confidence).toBe(1.0);
      expect(result.reasons).toEqual(["User is currently muted"]);
    });

    it("should not detect spam for normal message", async () => {
      const result = await spamDetectionService.detectSpam(
        userId,
        "Hello world, this is a normal message",
        conversationId
      );

      expect(result.isSpam).toBe(false);
      expect(result.confidence).toBe(0);
      expect(result.reasons).toEqual([]);
    });

    it("should detect excessive messaging spam", async () => {
      // Simulate sending 101 messages in one minute
      for (let i = 0; i < 101; i++) {
        await spamDetectionService.detectSpam(
          userId,
          `Message ${i}`,
          conversationId
        );
      }

      const result = await spamDetectionService.detectSpam(
        userId,
        "Another message",
        conversationId
      );

      // Check that excessive messaging was detected
      expect(result.reasons).toContain("Excessive messaging (>100 messages per minute)");
    });

    it("should detect repeated message spam", async () => {
      const repeatedMessage = "AAAAAAAAAAAAAAAAAAAA"; // Repeated characters (more than 10 chars)
      
      const result = await spamDetectionService.detectSpam(
        userId,
        repeatedMessage,
        conversationId
      );

      // Check that repeated message was detected
      expect(result.reasons).toContain("Repeated message detected");
    });

    it("should detect suspicious content spam", async () => {
      const suspiciousMessage = "CLICK HERE to win free money now!";
      
      const result = await spamDetectionService.detectSpam(
        userId,
        suspiciousMessage,
        conversationId
      );

      // Check that suspicious content was detected
      expect(result.reasons).toContain("Suspicious content detected");
    });

    it("should reset message count after one minute", async () => {
      // Send 101 messages
      for (let i = 0; i < 101; i++) {
        await spamDetectionService.detectSpam(
          userId,
          `Message ${i}`,
          conversationId
        );
      }

      // Advance time by more than one minute
      jest.advanceTimersByTime(61000); // 61 seconds

      // Send another message - should not be flagged as excessive
      const result = await spamDetectionService.detectSpam(
        userId,
        "New message after timeout",
        conversationId
      );

      // It might still be flagged for other reasons, but not for excessive messaging
      expect(result.reasons).not.toContain("Excessive messaging (>100 messages per minute)");
    });
  });

  describe("isRepeatedMessage", () => {
    it("should detect repeated characters as spam", () => {
      const result = (spamDetectionService as any).isRepeatedMessage(
        "user123",
        "AAAAAAAAAAAAAAAAAAAA"
      );
      expect(result).toBe(true);
    });

    it("should not flag normal messages as repeated", () => {
      const result = (spamDetectionService as any).isRepeatedMessage(
        "user123",
        "This is a normal message"
      );
      expect(result).toBe(false);
    });

    it("should not flag short messages as repeated", () => {
      const result = (spamDetectionService as any).isRepeatedMessage(
        "user123",
        "AA"
      );
      expect(result).toBe(false);
    });
  });

  describe("hasSuspiciousContent", () => {
    it("should detect spam keywords", () => {
      const result = (spamDetectionService as any).hasSuspiciousContent(
        "CLICK HERE to win free money now!"
      );
      expect(result).toBe(true);
    });

    it("should detect excessive capital letters", () => {
      const result = (spamDetectionService as any).hasSuspiciousContent(
        "THIS IS ALL CAPS AND VERY SPAMMY MESSAGE WITH MORE THAN TEN CHARACTERS"
      );
      expect(result).toBe(true);
    });

    it("should detect excessive special characters", () => {
      const result = (spamDetectionService as any).hasSuspiciousContent(
        "!@#$%^&*()!@#$%^&*()!@#$%^&*()!@#$%^&*()!@#$%^&*()" // Many special chars
      );
      expect(result).toBe(true);
    });

    it("should not flag normal messages", () => {
      const result = (spamDetectionService as any).hasSuspiciousContent(
        "This is a normal, legitimate message."
      );
      expect(result).toBe(false);
    });
  });

  describe("getRemainingMuteTime", () => {
    it("should return remaining mute time for muted user", () => {
      const muteDuration = 3600000; // 1 hour
      const futureTime = Date.now() + muteDuration;
      (spamDetectionService as any).muteMap.set("user123", futureTime);

      const remainingTime = spamDetectionService.getRemainingMuteTime("user123");
      expect(remainingTime).toBe(muteDuration);
    });

    it("should return 0 for non-muted user", () => {
      const remainingTime = spamDetectionService.getRemainingMuteTime("user123");
      expect(remainingTime).toBe(0);
    });

    it("should return 0 and clean up expired mute", () => {
      const pastTime = Date.now() - 1000; // 1 second in past
      (spamDetectionService as any).muteMap.set("user123", pastTime);

      const remainingTime = spamDetectionService.getRemainingMuteTime("user123");
      expect(remainingTime).toBe(0);
      
      // Verify user was removed from mute map
      expect((spamDetectionService as any).muteMap.has("user123")).toBe(false);
    });
  });
});