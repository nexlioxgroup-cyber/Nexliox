import { PresenceServiceImpl, PresenceService } from "../../src/application/services/PresenceService";
import { PresenceStatus } from "../../src/domain/models/Presence";

// Mock Redis client
const mockRedisClient = {
  connect: jest.fn(),
  setEx: jest.fn(),
  get: jest.fn(),
  sAdd: jest.fn(),
  sRem: jest.fn(),
  sMembers: jest.fn(),
};

// Mock createClient function
jest.mock("redis", () => ({
  createClient: jest.fn(() => mockRedisClient),
}));

describe("PresenceService", () => {
  let presenceService: PresenceService;
  
  beforeEach(() => {
    jest.clearAllMocks();
    presenceService = new PresenceServiceImpl();
  });

  describe("initializeRedis", () => {
    it("should initialize Redis client successfully", async () => {
      mockRedisClient.connect.mockResolvedValue(undefined);
      
      await presenceService.initializeRedis();
      
      expect(mockRedisClient.connect).toHaveBeenCalled();
    });

    it("should handle Redis connection failure gracefully", async () => {
      mockRedisClient.connect.mockRejectedValue(new Error("Connection failed"));
      
      // Mock console.error to suppress output
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();
      
      await presenceService.initializeRedis();
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe("updateUserPresence", () => {
    const userId = "test-user-id";
    const status = PresenceStatus.ONLINE;
    const metadata = { platform: "web", version: "1.0" };

    it("should update user presence with Redis available", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.setEx.mockResolvedValue(undefined);
      mockRedisClient.sAdd.mockResolvedValue(1);
      
      const result = await presenceService.updateUserPresence(userId, status, metadata);
      
      expect(result.userId).toBe(userId);
      expect(result.status).toBe(status);
      expect(result.metadata).toEqual(metadata);
      expect(mockRedisClient.setEx).toHaveBeenCalled();
      expect(mockRedisClient.sAdd).toHaveBeenCalledWith("online_users", userId);
    });

    it("should handle Redis errors gracefully", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.setEx.mockRejectedValue(new Error("Redis error"));
      
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();
      
      const result = await presenceService.updateUserPresence(userId, status, metadata);
      
      expect(result.userId).toBe(userId);
      expect(result.status).toBe(status);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it("should remove user from online set when offline", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.setEx.mockResolvedValue(undefined);
      mockRedisClient.sRem.mockResolvedValue(1);
      
      const result = await presenceService.updateUserPresence(userId, PresenceStatus.OFFLINE, {});
      
      expect(result.userId).toBe(userId);
      expect(result.status).toBe(PresenceStatus.OFFLINE);
      // Check that sRem was called with the correct parameters
      expect(mockRedisClient.sRem).toHaveBeenCalledWith("online_users", userId);
    });
  });

  describe("getUserPresence", () => {
    const userId = "test-user-id";
    const mockPresence = {
      id: "presence-123",
      userId,
      status: PresenceStatus.ONLINE,
      lastSeen: "2025-12-14T04:00:47.197Z",
      metadata: {},
      createdAt: "2025-12-14T04:00:47.197Z",
      updatedAt: "2025-12-14T04:00:47.197Z",
    };

    it("should get user presence from Redis", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.get.mockResolvedValue(JSON.stringify(mockPresence));
      
      const result = await presenceService.getUserPresence(userId);
      
      expect(result).toEqual(expect.objectContaining({
        userId,
        status: PresenceStatus.ONLINE
      }));
      expect(mockRedisClient.get).toHaveBeenCalledWith("presence:test-user-id");
    });

    it("should return null when user presence not found", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.get.mockResolvedValue(null);
      
      const result = await presenceService.getUserPresence(userId);
      
      expect(result).toBeNull();
    });

    it("should handle Redis errors gracefully", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.get.mockRejectedValue(new Error("Redis error"));
      
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();
      
      const result = await presenceService.getUserPresence(userId);
      
      expect(result).toBeNull();
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it("should return null when Redis is not available", async () => {
      (presenceService as any).redisClient = null;
      
      const result = await presenceService.getUserPresence(userId);
      
      expect(result).toBeNull();
    });
  });

  describe("getOnlineUsers", () => {
    const mockUserIds = ["user1", "user2"];

    it("should get online users from Redis", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.sMembers.mockResolvedValue(mockUserIds);
      // Mock getUserPresence to return presences
      (presenceService as any).getUserPresence = jest.fn()
        .mockResolvedValueOnce({ userId: "user1", status: PresenceStatus.ONLINE })
        .mockResolvedValueOnce({ userId: "user2", status: PresenceStatus.AWAY });
      
      const result = await presenceService.getOnlineUsers();
      
      expect(result).toHaveLength(2);
      expect(mockRedisClient.sMembers).toHaveBeenCalledWith("online_users");
    });

    it("should return empty array when Redis is not available", async () => {
      (presenceService as any).redisClient = null;
      
      const result = await presenceService.getOnlineUsers();
      
      expect(result).toEqual([]);
    });

    it("should handle Redis errors gracefully", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.sMembers.mockRejectedValue(new Error("Redis error"));
      
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();
      
      const result = await presenceService.getOnlineUsers();
      
      expect(result).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe("updateLastSeen", () => {
    const userId = "test-user-id";
    const mockPresence = {
      id: "presence-123",
      userId,
      status: PresenceStatus.ONLINE,
      lastSeen: new Date(Date.now() - 10000), // 10 seconds ago
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date(Date.now() - 10000),
    };

    it("should update last seen timestamp", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.get.mockResolvedValue(JSON.stringify(mockPresence));
      mockRedisClient.setEx.mockResolvedValue(undefined);
      
      const result = await presenceService.updateLastSeen(userId);
      
      expect(result.userId).toBe(userId);
      expect(result.lastSeen.getTime()).toBeGreaterThan(mockPresence.lastSeen.getTime());
      expect(mockRedisClient.setEx).toHaveBeenCalled();
    });

    it("should create new presence if not found", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.get.mockResolvedValue(null);
      // Mock updateUserPresence
      (presenceService as any).updateUserPresence = jest.fn().mockResolvedValue({
        userId,
        status: PresenceStatus.ONLINE,
        lastSeen: new Date(),
        metadata: {},
      });
      
      const result = await presenceService.updateLastSeen(userId);
      
      expect((presenceService as any).updateUserPresence).toHaveBeenCalledWith(userId, PresenceStatus.ONLINE);
    });

    it("should handle Redis errors gracefully", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.get.mockRejectedValue(new Error("Redis error"));
      
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();
      (presenceService as any).updateUserPresence = jest.fn().mockResolvedValue({
        userId,
        status: PresenceStatus.ONLINE,
        lastSeen: new Date(),
        metadata: {},
      });
      
      const result = await presenceService.updateLastSeen(userId);
      
      expect((presenceService as any).updateUserPresence).toHaveBeenCalledWith(userId, PresenceStatus.ONLINE);
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe("cleanupStalePresences", () => {
    const mockUserIds = ["user1", "user2"];

    it("should clean up stale presences", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.sMembers.mockResolvedValue(mockUserIds);
      // First user has presence, second user doesn't (stale)
      mockRedisClient.get
        .mockResolvedValueOnce(JSON.stringify({ userId: "user1" })) // User1 has presence
        .mockResolvedValueOnce(null); // User2 has no presence (stale)
      mockRedisClient.sRem.mockResolvedValue(1);
      
      await presenceService.cleanupStalePresences();
      
      expect(mockRedisClient.sMembers).toHaveBeenCalledWith("online_users");
      expect(mockRedisClient.get).toHaveBeenCalledTimes(2);
      expect(mockRedisClient.sRem).toHaveBeenCalledWith("online_users", "user2");
    });

    it("should handle Redis errors gracefully", async () => {
      (presenceService as any).redisClient = mockRedisClient;
      mockRedisClient.sMembers.mockRejectedValue(new Error("Redis error"));
      
      const consoleSpy = jest.spyOn(console, "error").mockImplementation();
      
      await presenceService.cleanupStalePresences();
      
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it("should do nothing when Redis is not available", async () => {
      (presenceService as any).redisClient = null;
      
      await presenceService.cleanupStalePresences();
      
      // Should not throw any errors
    });
  });
});