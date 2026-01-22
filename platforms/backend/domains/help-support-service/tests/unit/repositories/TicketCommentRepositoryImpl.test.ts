import { Pool } from 'pg';
import { TicketCommentRepositoryImpl } from '../../../src/infrastructure/repositories/TicketCommentRepositoryImpl';
import { TicketComment } from '../../../src/domain/models/TicketComment';

// Mock the pg Pool
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery
} as unknown as Pool;

describe('TicketCommentRepositoryImpl', () => {
  let commentRepository: TicketCommentRepositoryImpl;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of the repository with mock pool
    commentRepository = new TicketCommentRepositoryImpl(mockPool);
  });

  describe('create', () => {
    it('should create a new comment', async () => {
      // Arrange
      const commentData = {
        ticketId: 'ticket-123',
        authorId: 'user-456',
        body: 'This is a test comment',
        isInternal: false
      };
      
      const expectedResult = {
        id: 'comment-789',
        ticket_id: 'ticket-123',
        author_id: 'user-456',
        body: 'This is a test comment',
        is_internal: false,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [expectedResult] });

      // Act
      const result = await commentRepository.create(commentData);

      // Assert
      expect(result).toEqual({
        id: 'comment-789',
        ticketId: 'ticket-123',
        authorId: 'user-456',
        body: 'This is a test comment',
        isInternal: false,
        createdAt: expectedResult.created_at,
        updatedAt: expectedResult.updated_at
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO ticket_comments'),
        [
          commentData.ticketId,
          commentData.authorId,
          commentData.body,
          commentData.isInternal
        ]
      );
    });
  });

  describe('findById', () => {
    it('should return a comment when found', async () => {
      // Arrange
      const commentId = 'comment-789';
      const dbResult = {
        id: commentId,
        ticket_id: 'ticket-123',
        author_id: 'user-456',
        body: 'This is a test comment',
        is_internal: false,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [dbResult] });

      // Act
      const result = await commentRepository.findById(commentId);

      // Assert
      expect(result).toEqual({
        id: commentId,
        ticketId: 'ticket-123',
        authorId: 'user-456',
        body: 'This is a test comment',
        isInternal: false,
        createdAt: dbResult.created_at,
        updatedAt: dbResult.updated_at
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM ticket_comments WHERE id = $1',
        [commentId]
      );
    });

    it('should return null when comment is not found', async () => {
      // Arrange
      const commentId = 'non-existent-comment';
      mockQuery.mockResolvedValue({ rows: [] });

      // Act
      const result = await commentRepository.findById(commentId);

      // Assert
      expect(result).toBeNull();
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM ticket_comments WHERE id = $1',
        [commentId]
      );
    });
  });

  describe('findByTicketId', () => {
    it('should return comments for a ticket', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const dbResults = [
        {
          id: 'comment-789',
          ticket_id: ticketId,
          author_id: 'user-456',
          body: 'This is the first comment',
          is_internal: false,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: 'comment-101',
          ticket_id: ticketId,
          author_id: 'agent-202',
          body: 'This is the second comment',
          is_internal: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      
      mockQuery.mockResolvedValue({ rows: dbResults });

      // Act
      const result = await commentRepository.findByTicketId(ticketId);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].ticketId).toBe(ticketId);
      expect(result[1].ticketId).toBe(ticketId);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM ticket_comments WHERE ticket_id = $1 ORDER BY created_at ASC',
        [ticketId]
      );
    });
  });

  describe('update', () => {
    it('should update a comment with partial data', async () => {
      // Arrange
      const commentId = 'comment-789';
      const updates = { body: 'Updated comment body' };
      
      const dbResult = {
        id: commentId,
        ticket_id: 'ticket-123',
        author_id: 'user-456',
        body: 'Updated comment body',
        is_internal: false,
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [dbResult] });

      // Act
      const result = await commentRepository.update(commentId, updates);

      // Assert
      expect(result).toEqual({
        id: commentId,
        ticketId: 'ticket-123',
        authorId: 'user-456',
        body: 'Updated comment body',
        isInternal: false,
        createdAt: dbResult.created_at,
        updatedAt: dbResult.updated_at
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE ticket_comments'),
        [
          'Updated comment body', // body
          commentId // for WHERE clause
        ]
      );
    });
  });
});