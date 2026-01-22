import { CreatorTier, KYCStatus } from "../../../src/domain/models/Creator";

describe("Creator Model", () => {
  describe("CreatorTier", () => {
    it("should have correct values", () => {
      expect(CreatorTier.STANDARD).toBe("standard");
      expect(CreatorTier.PREMIUM).toBe("premium");
      expect(CreatorTier.VERIFIED).toBe("verified");
    });
  });

  describe("KYCStatus", () => {
    it("should have correct values", () => {
      expect(KYCStatus.NOT_SUBMITTED).toBe("not_submitted");
      expect(KYCStatus.PENDING).toBe("pending");
      expect(KYCStatus.VERIFIED).toBe("verified");
      expect(KYCStatus.REJECTED).toBe("rejected");
    });
  });
});
