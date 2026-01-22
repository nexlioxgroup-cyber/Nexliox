import { AuditLogRepositoryImpl } from "../../src/infrastructure/repositories/AuditLogRepositoryImpl";
import { AuditLogEntity } from "../../src/domain/models/AuditLog";
import { Pool } from "pg";

// Mock Pool
const mockPool: Pool = {
  query: jest.fn().mockResolvedValue({ rows: [] }),
} as any;

describe("Audit Log Cleanup", () => {
  let auditLogRepository: AuditLogRepositoryImpl;

  beforeEach(() => {
    auditLogRepository = new AuditLogRepositoryImpl(mockPool);
    (mockPool.query as jest.Mock).mockClear();
  });

  describe("deleteOlderThan", () => {
    it("should delete audit logs older than the specified date", async () => {
      // Mock the save method to not actually save to database
      (mockPool.query as jest.Mock).mockImplementation((query, values) => {
        if (query.includes("INSERT")) {
          return Promise.resolve({ rows: [] });
        } else if (query.includes("DELETE") && query.includes("created_at <")) {
          return Promise.resolve({ rows: [{ id: "1" }, { id: "2" }] }); // Return 2 deleted rows
        } else if (query.includes("SELECT") && query.includes("user_id =")) {
          // Return only the recent log after deletion
          return Promise.resolve({
            rows: [
              {
                id: "2",
                action: "user_updated",
                resource_type: "user",
                user_id: "user1",
                resource_id: "user123",
                details: JSON.stringify({ name: "Jane Doe" }),
                ip_address: null,
                user_agent: null,
                created_at: new Date(),
              },
            ],
          });
        }
        return Promise.resolve({ rows: [] });
      });

      // Create audit logs with different timestamps
      const oldLog = AuditLogEntity.create(
        "user_created",
        "user",
        "user1",
        "user123",
        { name: "John Doe" },
      );

      // Set the old log's createdAt to 100 days ago
      (oldLog as any).createdAt = new Date(
        Date.now() - 100 * 24 * 60 * 60 * 1000,
      );

      const recentLog = AuditLogEntity.create(
        "user_updated",
        "user",
        "user1",
        "user123",
        { name: "Jane Doe" },
      );

      // Set the recent log's createdAt to 1 day ago
      (recentLog as any).createdAt = new Date(
        Date.now() - 1 * 24 * 60 * 60 * 1000,
      );

      await auditLogRepository.save(oldLog);
      await auditLogRepository.save(recentLog);

      // Delete logs older than 30 days
      const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const deletedCount = await auditLogRepository.deleteOlderThan(cutoffDate);

      expect(deletedCount).toBe(2);

      // Verify the old log was deleted and the recent log remains
      const remainingLogs = await auditLogRepository.findByUserId("user1");
      expect(remainingLogs).toHaveLength(1);
      expect(remainingLogs[0].action).toBe("user_updated");
    });

    it("should not delete audit logs that are newer than the cutoff date", async () => {
      // Mock the save method to not actually save to database
      (mockPool.query as jest.Mock).mockImplementation((query, values) => {
        if (query.includes("INSERT")) {
          return Promise.resolve({ rows: [] });
        } else if (query.includes("DELETE") && query.includes("created_at <")) {
          return Promise.resolve({ rows: [] }); // Return 0 deleted rows
        } else if (query.includes("SELECT") && query.includes("user_id =")) {
          // Return both logs
          return Promise.resolve({
            rows: [
              {
                id: "1",
                action: "user_created",
                resource_type: "user",
                user_id: "user1",
                resource_id: "user123",
                details: JSON.stringify({ name: "John Doe" }),
                ip_address: null,
                user_agent: null,
                created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
              },
              {
                id: "2",
                action: "user_updated",
                resource_type: "user",
                user_id: "user1",
                resource_id: "user123",
                details: JSON.stringify({ name: "Jane Doe" }),
                ip_address: null,
                user_agent: null,
                created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
              },
            ],
          });
        }
        return Promise.resolve({ rows: [] });
      });

      // Create audit logs with recent timestamps
      const log1 = AuditLogEntity.create(
        "user_created",
        "user",
        "user1",
        "user123",
        { name: "John Doe" },
      );

      const log2 = AuditLogEntity.create(
        "user_updated",
        "user",
        "user1",
        "user123",
        { name: "Jane Doe" },
      );

      await auditLogRepository.save(log1);
      await auditLogRepository.save(log2);

      // Delete logs older than 30 days (all logs are newer)
      const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const deletedCount = await auditLogRepository.deleteOlderThan(cutoffDate);

      expect(deletedCount).toBe(0);

      // Verify all logs remain
      const remainingLogs = await auditLogRepository.findByUserId("user1");
      expect(remainingLogs).toHaveLength(2);
    });

    it("should return 0 when there are no audit logs to delete", async () => {
      // Mock the deleteOlderThan method to return 0
      (mockPool.query as jest.Mock).mockImplementation((query, values) => {
        if (query.includes("DELETE") && query.includes("created_at <")) {
          return Promise.resolve({ rows: [] }); // Return 0 deleted rows
        } else if (query.includes("SELECT") && query.includes("user_id =")) {
          return Promise.resolve({ rows: [] }); // Return no logs
        }
        return Promise.resolve({ rows: [] });
      });

      // Delete logs older than 30 days when there are no logs
      const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const deletedCount = await auditLogRepository.deleteOlderThan(cutoffDate);

      expect(deletedCount).toBe(0);
    });

    it("should delete all audit logs when cutoff date is in the future", async () => {
      // Mock the save method to not actually save to database
      (mockPool.query as jest.Mock).mockImplementation((query, values) => {
        if (query.includes("INSERT")) {
          return Promise.resolve({ rows: [] });
        } else if (query.includes("DELETE") && query.includes("created_at <")) {
          return Promise.resolve({ rows: [{ id: "1" }, { id: "2" }] }); // Return 2 deleted rows
        } else if (query.includes("SELECT") && query.includes("user_id =")) {
          // Return no logs after deletion
          return Promise.resolve({ rows: [] });
        }
        return Promise.resolve({ rows: [] });
      });

      // Create audit logs
      const log1 = AuditLogEntity.create(
        "user_created",
        "user",
        "user1",
        "user123",
        { name: "John Doe" },
      );

      const log2 = AuditLogEntity.create(
        "user_updated",
        "user",
        "user1",
        "user123",
        { name: "Jane Doe" },
      );

      await auditLogRepository.save(log1);
      await auditLogRepository.save(log2);

      // Delete logs older than a future date (should delete all)
      const cutoffDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const deletedCount = await auditLogRepository.deleteOlderThan(cutoffDate);

      expect(deletedCount).toBe(2);

      // Verify all logs were deleted
      const remainingLogs = await auditLogRepository.findByUserId("user1");
      expect(remainingLogs).toHaveLength(0);
    });
  });

  describe("findByUserId", () => {
    it("should return audit logs sorted by creation date (newest first)", async () => {
      // Mock the query method to return test data
      (mockPool.query as jest.Mock).mockResolvedValue({
        rows: [
          {
            id: "2",
            action: "user_updated",
            resource_type: "user",
            user_id: "user1",
            resource_id: "user123",
            details: JSON.stringify({ name: "Jane Doe" }),
            ip_address: null,
            user_agent: null,
            created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          },
          {
            id: "1",
            action: "user_created",
            resource_type: "user",
            user_id: "user1",
            resource_id: "user123",
            details: JSON.stringify({ name: "John Doe" }),
            ip_address: null,
            user_agent: null,
            created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
        ],
      });

      // Create audit logs with different timestamps
      const oldLog = AuditLogEntity.create(
        "user_created",
        "user",
        "user1",
        "user123",
        { name: "John Doe" },
      );

      // Set the old log's createdAt to 2 days ago
      (oldLog as any).createdAt = new Date(
        Date.now() - 2 * 24 * 60 * 60 * 1000,
      );

      const recentLog = AuditLogEntity.create(
        "user_updated",
        "user",
        "user1",
        "user123",
        { name: "Jane Doe" },
      );

      // Set the recent log's createdAt to 1 day ago
      (recentLog as any).createdAt = new Date(
        Date.now() - 1 * 24 * 60 * 60 * 1000,
      );

      await auditLogRepository.save(oldLog);
      await auditLogRepository.save(recentLog);

      // Retrieve logs and verify they are sorted by creation date (newest first)
      const logs = await auditLogRepository.findByUserId("user1");
      expect(logs).toHaveLength(2);
      expect(logs[0].action).toBe("user_updated"); // Most recent first
      expect(logs[1].action).toBe("user_created"); // Oldest second
    });
  });
});
