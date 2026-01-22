import {
  NotificationServiceImpl,
  NotificationService,
  PushNotificationPayload,
  FCMNotificationProvider,
  ConsoleNotificationProvider,
} from "../../src/application/services/NotificationService";

// Mock the config loader
jest.mock("../../config/app-config", () => ({
  loadConfig: () => ({
    databaseUrl: "postgresql://test:test@localhost:5432/test",
    jwtSecret: "test-secret",
    fcmServerKey: undefined,
  }),
}));

// Mock fetch for FCM provider
global.fetch = jest.fn();

describe("NotificationService", () => {
  let notificationService: NotificationService;
  let mockFetch: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch = global.fetch as jest.Mock;
    notificationService = new NotificationServiceImpl();
  });

  describe("ConsoleNotificationProvider", () => {
    let provider: ConsoleNotificationProvider;
    let consoleSpy: jest.SpyInstance;

    beforeEach(() => {
      provider = new ConsoleNotificationProvider();
      consoleSpy = jest.spyOn(console, "log").mockImplementation();
    });

    afterEach(() => {
      consoleSpy.mockRestore();
    });

    it("should send notification to console", async () => {
      const payload: PushNotificationPayload = {
        title: "Test Title",
        body: "Test Body",
        userId: "user123",
        conversationId: "conv123",
        data: { key: "value" },
      };

      const result = await provider.send("device-token-123", payload);

      expect(result).toBe(true);
      expect(consoleSpy).toHaveBeenCalledWith(
        "[Mock Push] To: device-token-123, Title: Test Title, Body: Test Body"
      );
    });
  });

  describe("FCMNotificationProvider", () => {
    let provider: FCMNotificationProvider;

    beforeEach(() => {
      provider = new FCMNotificationProvider("test-server-key");
    });

    it("should send notification via FCM successfully", async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          failure: 0,
          results: [{ message_id: "1:08" }],
        }),
        status: 200,
        statusText: "OK",
      };
      mockFetch.mockResolvedValue(mockResponse);

      const payload: PushNotificationPayload = {
        title: "Test Title",
        body: "Test Body",
        userId: "user123",
        conversationId: "conv123",
      };

      const result = await provider.send("device-token-123", payload);

      expect(result).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        "https://fcm.googleapis.com/fcm/send",
        expect.objectContaining({
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "key=test-server-key",
          },
        })
      );
    });

    it("should return false when FCM response is not ok", async () => {
      const mockResponse = {
        ok: false,
        status: 401,
        statusText: "Unauthorized",
      };
      mockFetch.mockResolvedValue(mockResponse);
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      const payload: PushNotificationPayload = {
        title: "Test Title",
        body: "Test Body",
        userId: "user123",
        conversationId: "conv123",
      };

      const result = await provider.send("device-token-123", payload);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith(
        "FCM error: 401 Unauthorized"
      );
      consoleSpy.mockRestore();
    });

    it("should return false when FCM reports failure", async () => {
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          failure: 1,
          results: [{ error: "InvalidRegistration" }],
        }),
      };
      mockFetch.mockResolvedValue(mockResponse);
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      const payload: PushNotificationPayload = {
        title: "Test Title",
        body: "Test Body",
        userId: "user123",
        conversationId: "conv123",
      };

      const result = await provider.send("invalid-device-token", payload);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith(
        "FCM failure:",
        [{ error: "InvalidRegistration" }]
      );
      consoleSpy.mockRestore();
    });

    it("should handle network errors gracefully", async () => {
      mockFetch.mockRejectedValue(new Error("Network error"));
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      const payload: PushNotificationPayload = {
        title: "Test Title",
        body: "Test Body",
        userId: "user123",
        conversationId: "conv123",
      };

      const result = await provider.send("device-token-123", payload);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith(
        "FCM network error:",
        new Error("Network error")
      );
      consoleSpy.mockRestore();
    });
  });

  describe("sendPushNotification", () => {
    const payload: PushNotificationPayload = {
      title: "Test Title",
      body: "Test Body",
      userId: "user123",
      conversationId: "conv123",
    };

    it("should send notification to registered devices", async () => {
      // Register a device token
      await notificationService.registerDeviceToken("user123", "device-token-123", "ios");

      // Mock provider to return success
      (notificationService as any).provider = {
        send: jest.fn().mockResolvedValue(true),
      };

      const result = await notificationService.sendPushNotification(payload);

      expect(result).toBe(true);
      expect((notificationService as any).provider.send).toHaveBeenCalledWith(
        "device-token-123",
        payload
      );
    });

    it("should return false when no devices are registered", async () => {
      const consoleSpy = jest.spyOn(console, "debug").mockImplementation();

      const result = await notificationService.sendPushNotification(payload);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith(
        "No device tokens registered for user user123"
      );
      consoleSpy.mockRestore();
    });

    it("should handle provider errors gracefully", async () => {
      // Register a device token
      await notificationService.registerDeviceToken("user123", "device-token-123", "ios");

      // Mock provider to throw error
      (notificationService as any).provider = {
        send: jest.fn().mockRejectedValue(new Error("Provider error")),
      };
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();

      const result = await notificationService.sendPushNotification(payload);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith(
        "Failed to send push notification:",
        new Error("Provider error")
      );
      consoleSpy.mockRestore();
    });
  });

  describe("sendBulkPushNotifications", () => {
    it("should send bulk notifications", async () => {
      const payloads: PushNotificationPayload[] = [
        {
          title: "Notification 1",
          body: "Body 1",
          userId: "user1",
          conversationId: "conv1",
        },
        {
          title: "Notification 2",
          body: "Body 2",
          userId: "user2",
          conversationId: "conv2",
        },
      ];

      // Mock sendPushNotification to return specific results
      (notificationService as any).sendPushNotification = jest.fn()
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce(false);

      const results = await notificationService.sendBulkPushNotifications(payloads);

      expect(results).toEqual([true, false]);
      expect((notificationService as any).sendPushNotification).toHaveBeenCalledTimes(2);
    });
  });

  describe("registerDeviceToken", () => {
    it("should register a new device token", async () => {
      await notificationService.registerDeviceToken("user123", "device-token-123", "ios");

      const tokens = (notificationService as any).getDeviceTokensForUser("user123");
      expect(tokens).toEqual([
        { token: "device-token-123", type: "ios", userId: "user123" },
      ]);
    });

    it("should update existing device token", async () => {
      // Register initial token
      await notificationService.registerDeviceToken("user123", "device-token-123", "ios");
      
      // Update token with new type
      await notificationService.registerDeviceToken("user123", "device-token-123", "android");

      const tokens = (notificationService as any).getDeviceTokensForUser("user123");
      expect(tokens).toEqual([
        { token: "device-token-123", type: "android", userId: "user123" },
      ]);
    });

    it("should register multiple tokens for the same user", async () => {
      await notificationService.registerDeviceToken("user123", "device-token-1", "ios");
      await notificationService.registerDeviceToken("user123", "device-token-2", "android");

      const tokens = (notificationService as any).getDeviceTokensForUser("user123");
      expect(tokens).toEqual([
        { token: "device-token-1", type: "ios", userId: "user123" },
        { token: "device-token-2", type: "android", userId: "user123" },
      ]);
    });
  });

  describe("unregisterDeviceToken", () => {
    it("should unregister a device token", async () => {
      // Register tokens
      await notificationService.registerDeviceToken("user123", "device-token-1", "ios");
      await notificationService.registerDeviceToken("user123", "device-token-2", "android");

      // Unregister one token
      await notificationService.unregisterDeviceToken("user123", "device-token-1");

      const tokens = (notificationService as any).getDeviceTokensForUser("user123");
      expect(tokens).toEqual([
        { token: "device-token-2", type: "android", userId: "user123" },
      ]);
    });

    it("should handle unregistering non-existent token gracefully", async () => {
      // Register one token
      await notificationService.registerDeviceToken("user123", "device-token-1", "ios");

      // Try to unregister non-existent token
      await notificationService.unregisterDeviceToken("user123", "non-existent-token");

      const tokens = (notificationService as any).getDeviceTokensForUser("user123");
      expect(tokens).toEqual([
        { token: "device-token-1", type: "ios", userId: "user123" },
      ]);
    });

    it("should handle unregistering from non-existent user gracefully", async () => {
      // Try to unregister token from user with no registered tokens
      await notificationService.unregisterDeviceToken("non-existent-user", "device-token-1");

      // Should not throw any errors
    });
  });

  describe("getDeviceTokensForUser", () => {
    it("should return device tokens for a user", () => {
      // Register tokens
      (notificationService as any).deviceTokens.set("user123", [
        { token: "device-token-1", type: "ios", userId: "user123" },
        { token: "device-token-2", type: "android", userId: "user123" },
      ]);

      const tokens = (notificationService as any).getDeviceTokensForUser("user123");
      expect(tokens).toEqual([
        { token: "device-token-1", type: "ios", userId: "user123" },
        { token: "device-token-2", type: "android", userId: "user123" },
      ]);
    });

    it("should return empty array for user with no tokens", () => {
      const tokens = (notificationService as any).getDeviceTokensForUser("user123");
      expect(tokens).toEqual([]);
    });
  });
});