import { DeliveryReconciler } from "../../../src/background-jobs/DeliveryReconciler";
import { MessageStatusRepository } from "../../../src/domain/repositories/MessageStatusRepository";
import { NotificationService } from "../../../src/application/services/NotificationService";
import { Pool } from "pg";

describe("DeliveryReconciler", () => {
  let deliveryReconciler: DeliveryReconciler;
  let mockMessageStatusRepository: jest.Mocked<MessageStatusRepository>;
  let mockNotificationService: jest.Mocked<NotificationService>;
  let mockDbPool: jest.Mocked<Pool>;

  beforeEach(() => {
    mockMessageStatusRepository = {
      findUndeliveredMessages: jest.fn(),
      update: jest.fn(),
      create: jest.fn(),
      findByMessageId: jest.fn(),
      findByUserId: jest.fn(),
      findByMessageIdAndUserId: jest.fn(),
      delete: jest.fn(),
    };

    mockNotificationService = {
      sendPushNotification: jest.fn(),
    } as any;
    
    mockDbPool = {
      query: jest.fn().mockResolvedValue({
        rows: [],
        rowCount: 0,
      }),
    } as any;

    deliveryReconciler = new DeliveryReconciler(
      mockMessageStatusRepository,
      mockNotificationService,
      mockDbPool,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
    deliveryReconciler.stop();
  });

  describe("reconcileDeliveries", () => {
    it("should process undelivered messages and send notifications", async () => {
      const mockUndeliveredMessages = [
        {
          messageId: "msg1",
          userId: "user1",
        },
        {
          messageId: "msg2",
          userId: "user2",
        },
      ];

      mockMessageStatusRepository.findUndeliveredMessages.mockResolvedValue(
        mockUndeliveredMessages,
      );
      mockNotificationService.sendPushNotification.mockResolvedValue(true);

      // Access private method for testing
      await (deliveryReconciler as any).reconcileDeliveries();

      expect(
        mockMessageStatusRepository.findUndeliveredMessages,
      ).toHaveBeenCalled();
      expect(
        mockNotificationService.sendPushNotification,
      ).toHaveBeenCalledTimes(2);
      expect(mockNotificationService.sendPushNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user1",
          title: "New Message",
          body: "You have a new message",
          data: { messageId: "msg1" },
        }),
      );
      expect(mockNotificationService.sendPushNotification).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user2",
          title: "New Message",
          body: "You have a new message",
          data: { messageId: "msg2" },
        }),
      );
    });

    it("should handle errors gracefully", async () => {
      mockMessageStatusRepository.findUndeliveredMessages.mockRejectedValue(
        new Error("Database error"),
      );

      // Should throw the error as per implementation
      await expect(
        (deliveryReconciler as any).reconcileDeliveries(),
      ).rejects.toThrow("Database error");

      expect(
        mockMessageStatusRepository.findUndeliveredMessages,
      ).toHaveBeenCalled();
    });

    it("should do nothing if no undelivered messages", async () => {
      mockMessageStatusRepository.findUndeliveredMessages.mockResolvedValue([]);

      await (deliveryReconciler as any).reconcileDeliveries();

      expect(
        mockMessageStatusRepository.findUndeliveredMessages,
      ).toHaveBeenCalled();
      expect(
        mockNotificationService.sendPushNotification,
      ).not.toHaveBeenCalled();
    });
  });
});
