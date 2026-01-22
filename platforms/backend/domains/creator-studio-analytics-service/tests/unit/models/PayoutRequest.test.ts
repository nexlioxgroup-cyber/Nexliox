import { PayoutStatus } from "../../../src/domain/models/PayoutRequest";

describe("PayoutRequest Model", () => {
  describe("PayoutStatus", () => {
    it("should have correct values", () => {
      expect(PayoutStatus.PENDING).toBe("pending");
      expect(PayoutStatus.PROCESSING).toBe("processing");
      expect(PayoutStatus.COMPLETED).toBe("completed");
      expect(PayoutStatus.FAILED).toBe("failed");
      expect(PayoutStatus.CANCELLED).toBe("cancelled");
    });
  });
});
