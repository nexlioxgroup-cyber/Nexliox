import { EventType } from "../../../src/domain/models/CreatorEvent";

describe("CreatorEvent Model", () => {
  describe("EventType", () => {
    it("should have correct values", () => {
      expect(EventType.METRIC_UPDATED).toBe("metric.updated");
      expect(EventType.SCHEDULE_CREATED).toBe("schedule.created");
      expect(EventType.PAYOUT_INITIATED).toBe("payout.initiated");
      expect(EventType.THRESHOLD_REACHED).toBe("threshold.reached");
      expect(EventType.CONTENT_CLAIMED).toBe("content.claimed");
    });
  });
});
