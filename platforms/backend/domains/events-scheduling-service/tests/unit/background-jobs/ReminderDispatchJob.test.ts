import { ReminderDispatchJob } from '../../../src/background-jobs/ReminderDispatchJob';
import { ScheduledJobService } from '../../../src/application/services/ScheduledJobService';
import { EventService } from '../../../src/application/services/EventService';
import { RSVPService } from '../../../src/application/services/RSVPService';
import { Event, EventStatus } from '../../../src/domain/models/Event';

describe('ReminderDispatchJob', () => {
  let reminderDispatchJob: ReminderDispatchJob;
  let mockScheduledJobService: jest.Mocked<ScheduledJobService>;
  let mockEventService: jest.Mocked<EventService>;
  let mockRSVPService: jest.Mocked<RSVPService>;

  beforeEach(() => {
    // Create mock services
    mockScheduledJobService = {
      getJob: jest.fn(),
      getJobByIdempotencyToken: jest.fn(),
      getJobsByStatus: jest.fn(),
      getJobsScheduledBefore: jest.fn(),
      createJob: jest.fn(),
      updateJob: jest.fn(),
      deleteJob: jest.fn(),
      executeJob: jest.fn(),
      cancelJob: jest.fn()
    };

    mockEventService = {
      getEvent: jest.fn(),
      getEventsByHost: jest.fn(),
      getEventsByStatus: jest.fn(),
      getEventsByType: jest.fn(),
      getEventsByTimeRange: jest.fn(),
      createEvent: jest.fn(),
      updateEvent: jest.fn(),
      deleteEvent: jest.fn(),
      publishEvent: jest.fn(),
      cancelEvent: jest.fn(),
      completeEvent: jest.fn()
    };

    mockRSVPService = {
      getRSVP: jest.fn(),
      getRSVPsByEvent: jest.fn(),
      getRSVPsByUser: jest.fn(),
      getRSVPsByStatus: jest.fn(),
      getRSVPByEventAndUser: jest.fn(),
      createRSVP: jest.fn(),
      updateRSVP: jest.fn(),
      deleteRSVP: jest.fn(),
      confirmRSVP: jest.fn(),
      cancelRSVP: jest.fn()
    };

    reminderDispatchJob = new ReminderDispatchJob(mockScheduledJobService, mockEventService, mockRSVPService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('run', () => {
    it('should execute the reminder dispatch job successfully', async () => {
      // Mock the service to return an empty array of events
      mockEventService.getEventsByTimeRange.mockResolvedValue([]);
      
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await reminderDispatchJob.run();

      expect(mockEventService.getEventsByTimeRange).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running reminder dispatch job...', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Found 0 upcoming events for reminders', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Reminder dispatch job completed successfully', '');
      expect(consoleErrorSpy).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should handle errors during execution', async () => {
      const error = new Error('Test error');
      mockEventService.getEventsByTimeRange.mockRejectedValue(error);
      
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(reminderDispatchJob.run()).rejects.toThrow('Test error');

      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running reminder dispatch job...', '');
      expect(consoleErrorSpy).toHaveBeenCalledWith('[ERROR] Error in reminder dispatch job:', error);

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });
  });
});