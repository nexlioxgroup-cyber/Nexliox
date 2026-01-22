import { ScheduleStatus } from '../../../src/domain/models/Schedule';

describe('Schedule Model', () => {
  describe('ScheduleStatus', () => {
    it('should have correct values', () => {
      expect(ScheduleStatus.DRAFT).toBe('draft');
      expect(ScheduleStatus.SCHEDULED).toBe('scheduled');
      expect(ScheduleStatus.PUBLISHED).toBe('published');
      expect(ScheduleStatus.FAILED).toBe('failed');
      expect(ScheduleStatus.CANCELLED).toBe('cancelled');
    });
  });
});