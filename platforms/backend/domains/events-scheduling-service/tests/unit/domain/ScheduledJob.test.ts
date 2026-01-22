import { JobStatus, ScheduledJob } from '../../../src/domain/models/ScheduledJob';

describe('ScheduledJob Domain Model', () => {
  describe('JobStatus Enum', () => {
    it('should have correct values', () => {
      expect(JobStatus.PENDING).toBe('pending');
      expect(JobStatus.RUNNING).toBe('running');
      expect(JobStatus.COMPLETED).toBe('completed');
      expect(JobStatus.FAILED).toBe('failed');
      expect(JobStatus.CANCELLED).toBe('cancelled');
    });
  });

  describe('ScheduledJob Interface', () => {
    it('should define required properties', () => {
      const job: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-123',
        status: JobStatus.PENDING,
        scheduledAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      expect(job).toBeDefined();
      expect(job.id).toBe('123');
      expect(job.spec).toEqual({ type: 'reminder', eventId: '456' });
      expect(job.idempotencyToken).toBe('token-123');
      expect(job.status).toBe(JobStatus.PENDING);
    });

    it('should allow optional properties', () => {
      const job: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-123',
        status: JobStatus.PENDING,
        scheduledAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
        result: { success: true },
        executedAt: new Date()
      };

      expect(job.result).toEqual({ success: true });
      expect(job.executedAt).toBeDefined();
    });
  });
});