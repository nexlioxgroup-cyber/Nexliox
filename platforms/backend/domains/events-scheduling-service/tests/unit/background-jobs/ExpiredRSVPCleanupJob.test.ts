import { ExpiredRSVPCleanupJob } from '../../../src/background-jobs/ExpiredRSVPCleanupJob';
import { RSVPService } from '../../../src/application/services/RSVPService';
import { TicketService } from '../../../src/application/services/TicketService';
import { RSVP, RSVPStatus } from '../../../src/domain/models/RSVP';

describe('ExpiredRSVPCleanupJob', () => {
  let expiredRSVPCleanupJob: ExpiredRSVPCleanupJob;
  let mockRSVPService: jest.Mocked<RSVPService>;
  let mockTicketService: jest.Mocked<TicketService>;

  beforeEach(() => {
    // Create mock services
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

    mockTicketService = {
      getTicket: jest.fn(),
      getTicketsByEvent: jest.fn(),
      getTicketsByOwner: jest.fn(),
      getTicketsByStatus: jest.fn(),
      getTicketByRef: jest.fn(),
      createTicket: jest.fn(),
      updateTicket: jest.fn(),
      deleteTicket: jest.fn(),
      payTicket: jest.fn(),
      refundTicket: jest.fn(),
      cancelTicket: jest.fn()
    };

    expiredRSVPCleanupJob = new ExpiredRSVPCleanupJob(mockRSVPService, mockTicketService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('run', () => {
    it('should execute the expired RSVP cleanup job successfully', async () => {
      // Mock the service to return an empty array of pending RSVPs
      mockRSVPService.getRSVPsByStatus.mockResolvedValue([]);
      
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expiredRSVPCleanupJob.run();

      expect(mockRSVPService.getRSVPsByStatus).toHaveBeenCalledWith(RSVPStatus.PENDING);
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running expired RSVP cleanup job...', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Found 0 expired RSVPs to process', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Expired RSVP cleanup job completed successfully', '');
      expect(consoleErrorSpy).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should handle errors during execution', async () => {
      const error = new Error('Test error');
      mockRSVPService.getRSVPsByStatus.mockRejectedValue(error);
      
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(expiredRSVPCleanupJob.run()).rejects.toThrow('Test error');

      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running expired RSVP cleanup job...', '');
      expect(consoleErrorSpy).toHaveBeenCalledWith('[ERROR] Error in expired RSVP cleanup job:', error);

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });
  });
});