import { Pool } from 'pg';
import { TicketRepositoryImpl } from '../../../src/infrastructure/repositories/TicketRepositoryImpl';
import { Ticket, TicketStatus, TicketPriority, TicketChannel } from '../../../src/domain/models/Ticket';

// Mock the pg Pool
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery
} as unknown as Pool;

describe('TicketRepositoryImpl', () => {
  let ticketRepository: TicketRepositoryImpl;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of the repository with mock pool
    ticketRepository = new TicketRepositoryImpl(mockPool);
  });

  describe('create', () => {
    it('should create a new ticket', async () => {
      // Arrange
      const ticketData = {
        userId: 'user-123',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP
      };
      
      const expectedResult = {
        id: 'ticket-123',
        user_id: 'user-123',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: 'open',
        priority: 'medium',
        channel_id: 'in_app',
        assignee_id: null,
        created_at: new Date(),
        updated_at: new Date(),
        closed_at: null
      };
      
      mockQuery.mockResolvedValue({ rows: [expectedResult] });

      // Act
      const result = await ticketRepository.create(ticketData);

      // Assert
      expect(result).toEqual({
        id: 'ticket-123',
        userId: 'user-123',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        assigneeId: undefined,
        createdAt: expectedResult.created_at,
        updatedAt: expectedResult.updated_at,
        closedAt: undefined
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO tickets'),
        [
          ticketData.userId,
          ticketData.subject,
          ticketData.body,
          ticketData.status,
          ticketData.priority,
          undefined, // assigneeId
          ticketData.channelId
        ]
      );
    });
  });

  describe('findById', () => {
    it('should return a ticket when found', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const dbResult = {
        id: ticketId,
        user_id: 'user-123',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: 'open',
        priority: 'medium',
        channel_id: 'in_app',
        assignee_id: null,
        created_at: new Date(),
        updated_at: new Date(),
        closed_at: null
      };
      
      mockQuery.mockResolvedValue({ rows: [dbResult] });

      // Act
      const result = await ticketRepository.findById(ticketId);

      // Assert
      expect(result).toEqual({
        id: ticketId,
        userId: 'user-123',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        assigneeId: undefined,
        createdAt: dbResult.created_at,
        updatedAt: dbResult.updated_at,
        closedAt: undefined
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM tickets WHERE id = $1',
        [ticketId]
      );
    });

    it('should return null when ticket is not found', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      mockQuery.mockResolvedValue({ rows: [] });

      // Act
      const result = await ticketRepository.findById(ticketId);

      // Assert
      expect(result).toBeNull();
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM tickets WHERE id = $1',
        [ticketId]
      );
    });
  });

  describe('update', () => {
    it('should update a ticket with partial data', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const updates = { subject: 'Updated Subject', priority: TicketPriority.HIGH };
      
      const dbResult = {
        id: ticketId,
        user_id: 'user-123',
        subject: 'Updated Subject',
        body: 'This is a test ticket',
        status: 'open',
        priority: 'high',
        channel_id: 'in_app',
        assignee_id: null,
        created_at: new Date(),
        updated_at: new Date(),
        closed_at: null
      };
      
      mockQuery.mockResolvedValue({ rows: [dbResult] });

      // Act
      const result = await ticketRepository.update(ticketId, updates);

      // Assert
      expect(result).toEqual({
        id: ticketId,
        userId: 'user-123',
        subject: 'Updated Subject',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.HIGH,
        channelId: TicketChannel.IN_APP,
        assigneeId: undefined,
        createdAt: dbResult.created_at,
        updatedAt: dbResult.updated_at,
        closedAt: undefined
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE tickets'),
        [
          'Updated Subject', // subject
          'high', // priority
          ticketId // for WHERE clause
        ]
      );
    });
  });

  describe('findByStatus', () => {
    it('should return tickets with the specified status', async () => {
      // Arrange
      const status = TicketStatus.OPEN;
      const dbResults = [
        {
          id: 'ticket-123',
          user_id: 'user-123',
          subject: 'Test Ticket 1',
          body: 'This is test ticket 1',
          status: 'open',
          priority: 'medium',
          channel_id: 'in_app',
          assignee_id: null,
          created_at: new Date(),
          updated_at: new Date(),
          closed_at: null
        },
        {
          id: 'ticket-456',
          user_id: 'user-456',
          subject: 'Test Ticket 2',
          body: 'This is test ticket 2',
          status: 'open',
          priority: 'high',
          channel_id: 'email',
          assignee_id: 'agent-789',
          created_at: new Date(),
          updated_at: new Date(),
          closed_at: null
        }
      ];
      
      mockQuery.mockResolvedValue({ rows: dbResults });

      // Act
      const result = await ticketRepository.findByStatus(status);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].status).toBe(TicketStatus.OPEN);
      expect(result[1].status).toBe(TicketStatus.OPEN);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM tickets WHERE status = $1 ORDER BY created_at DESC',
        [status]
      );
    });
  });

  describe('findOpenTickets', () => {
    it('should return open and in-progress tickets', async () => {
      // Arrange
      const dbResults = [
        {
          id: 'ticket-123',
          user_id: 'user-123',
          subject: 'Open Ticket',
          body: 'This is an open ticket',
          status: 'open',
          priority: 'medium',
          channel_id: 'in_app',
          assignee_id: null,
          created_at: new Date(),
          updated_at: new Date(),
          closed_at: null
        },
        {
          id: 'ticket-456',
          user_id: 'user-456',
          subject: 'In Progress Ticket',
          body: 'This is an in-progress ticket',
          status: 'in_progress',
          priority: 'high',
          channel_id: 'email',
          assignee_id: 'agent-789',
          created_at: new Date(),
          updated_at: new Date(),
          closed_at: null
        }
      ];
      
      mockQuery.mockResolvedValue({ rows: dbResults });

      // Act
      const result = await ticketRepository.findOpenTickets();

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].status).toBe(TicketStatus.OPEN);
      expect(result[1].status).toBe(TicketStatus.IN_PROGRESS);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM tickets WHERE status IN ($1, $2) ORDER BY created_at ASC',
        [TicketStatus.OPEN, TicketStatus.IN_PROGRESS]
      );
    });
  });
});