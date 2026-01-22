import { PayoutProcessorJob } from "../../../src/background-jobs/PayoutProcessorJob";
import { PayoutService } from "../../../src/application/services/PayoutService";
import { PayoutRequestRepository } from "../../../src/domain/repositories";

// Mock the services that the job depends on
jest.mock("../../../src/application/services/PayoutService");
jest.mock("../../../src/domain/repositories");

describe("PayoutProcessorJob", () => {
  let payoutProcessorJob: PayoutProcessorJob;
  let mockPayoutService: jest.Mocked<PayoutService>;
  let mockPayoutRequestRepository: jest.Mocked<PayoutRequestRepository>;

  beforeEach(() => {
    mockPayoutService = {
      processPayouts: jest.fn(),
    } as any;

    mockPayoutRequestRepository = {
      // Add any required methods here
    } as any;

    payoutProcessorJob = new PayoutProcessorJob(
      mockPayoutService,
      mockPayoutRequestRepository
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("run", () => {
    it("should execute the payout processing job", async () => {
      // Mock the processPayouts method to resolve
      mockPayoutService.processPayouts.mockResolvedValue();

      await payoutProcessorJob.run();

      expect(mockPayoutService.processPayouts).toHaveBeenCalled();
    });

    it("should handle errors during job execution", async () => {
      const errorMessage = "Test error";
      mockPayoutService.processPayouts.mockRejectedValue(new Error(errorMessage));

      await expect(payoutProcessorJob.run()).rejects.toThrow(errorMessage);

      expect(mockPayoutService.processPayouts).toHaveBeenCalled();
    });
  });
});