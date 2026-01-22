import { TicketIssuanceJob } from '../../../src/background-jobs/TicketIssuanceJob';
import { TicketService } from '../../../src/application/services/TicketService';
import { Ticket, TicketStatus } from '../../../src/domain/models/Ticket';

describe('TicketIssuanceJob', () => {
  let ticketIssuanceJob: TicketIssuanceJob;
  let mockTicketService: jest.Mocked<TicketService>;

  beforeEach(() => {
    // Create a mock service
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

    ticketIssuanceJob = new TicketIssuanceJob(mockTicketService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('run', () => {
    it('should execute the ticket issuance job successfully', async () => {
      // Mock the service to return an empty array of paid tickets
      mockTicketService.getTicketsByStatus.mockResolvedValue([]);
      
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await ticketIssuanceJob.run();

      expect(mockTicketService.getTicketsByStatus).toHaveBeenCalledWith(TicketStatus.PAID);
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running ticket issuance job...', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Found 0 tickets to process', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Ticket issuance job completed successfully', '');
      expect(consoleErrorSpy).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should handle errors during execution', async () => {
      const error = new Error('Test error');
      mockTicketService.getTicketsByStatus.mockRejectedValue(error);
      
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(ticketIssuanceJob.run()).rejects.toThrow('Test error');

      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running ticket issuance job...', '');
      expect(consoleErrorSpy).toHaveBeenCalledWith('[ERROR] Error in ticket issuance job:', error);

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('generateTicketArtifact', () => {
    it('should generate a ticket artifact', async () => {
      const ticket = { id: '123' } as Ticket;
      const artifact = await (ticketIssuanceJob as any).generateTicketArtifact(ticket);

      expect(artifact.ref).toContain('ticket-123-');
      expect(artifact.url).toContain('https://tickets.nexliox.com/ticket/123');
      expect(artifact.url).toContain('ref=ticket-123-');
    });
  });
});