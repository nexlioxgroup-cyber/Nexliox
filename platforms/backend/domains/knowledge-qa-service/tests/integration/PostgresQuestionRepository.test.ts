import { Pool } from 'pg';
import { PostgresQuestionRepository } from '../../src/infrastructure/repositories/PostgresQuestionRepository';

// Mock the database pool
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
    connect: jest.fn()
  };
  return { Pool: jest.fn(() => mPool) };
});

// Mock the database initialization
jest.mock('../../src/infrastructure/database', () => {
  const mockPool = {
    query: jest.fn(),
    connect: jest.fn()
  };
  
  return {
    getDatabasePool: () => mockPool,
    initializeDatabase: jest.fn()
  };
});

describe('PostgresQuestionRepository', () => {
  let repository: PostgresQuestionRepository;
  let mockPool: any;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Get the mock pool instance
    const databaseModule = require('../../src/infrastructure/database');
    mockPool = databaseModule.getDatabasePool();
    
    repository = new PostgresQuestionRepository();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a question and return it', async () => {
      const input = {
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        authorId: 'user-123'
      };

      const mockResult = {
        rows: [{
          id: 'question-123',
          title: 'Test Question',
          body: 'This is a test question',
          topics: JSON.stringify(['test']),
          status: 'published',
          author_id: 'user-123',
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.create(input);

      expect(result).toEqual({
        id: 'question-123',
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        status: 'published',
        authorId: 'user-123',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO questions'),
        expect.arrayContaining([
          'Test Question',
          'This is a test question',
          JSON.stringify(['test']),
          'published',
          'user-123'
        ])
      );
    });
  });

  describe('findById', () => {
    it('should retrieve a question by ID', async () => {
      const mockResult = {
        rows: [{
          id: 'question-123',
          title: 'Test Question',
          body: 'This is a test question',
          topics: JSON.stringify(['test']),
          status: 'published',
          author_id: 'user-123',
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.findById('question-123');

      expect(result).toEqual({
        id: 'question-123',
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        status: 'published',
        authorId: 'user-123',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM questions WHERE id = $1;',
        ['question-123']
      );
    });

    it('should return null for non-existent question', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await repository.findById('non-existent-id');

      expect(result).toBeNull();
      expect(mockPool.query).toHaveBeenCalledWith(
        'SELECT * FROM questions WHERE id = $1;',
        ['non-existent-id']
      );
    });
  });

  describe('update', () => {
    it('should update a question and return it', async () => {
      const input = {
        id: 'question-123',
        title: 'Updated Question'
      };

      const mockResult = {
        rows: [{
          id: 'question-123',
          title: 'Updated Question',
          body: 'This is a test question',
          topics: JSON.stringify(['test']),
          status: 'published',
          author_id: 'user-123',
          created_at: new Date(),
          updated_at: new Date()
        }]
      };

      mockPool.query.mockResolvedValue(mockResult);

      const result = await repository.update(input);

      expect(result).toEqual({
        id: 'question-123',
        title: 'Updated Question',
        body: 'This is a test question',
        topics: ['test'],
        status: 'published',
        authorId: 'user-123',
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date)
      });

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE questions'),
        expect.arrayContaining(['Updated Question', 'question-123'])
      );
    });

    it('should throw an error if question does not exist', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const input = {
        id: 'non-existent-id',
        title: 'Updated Question'
      };

      await expect(repository.update(input))
        .rejects
        .toThrow('Question with id non-existent-id not found');

      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE questions'),
        expect.arrayContaining(['Updated Question', 'non-existent-id'])
      );
    });
  });

  describe('delete', () => {
    it('should delete a question and return true', async () => {
      mockPool.query.mockResolvedValue({ rows: [{ id: 'question-123' }] });

      const result = await repository.delete('question-123');

      expect(result).toBe(true);
      expect(mockPool.query).toHaveBeenCalledWith(
        'DELETE FROM questions WHERE id = $1 RETURNING id;',
        ['question-123']
      );
    });

    it('should return false for non-existent question', async () => {
      mockPool.query.mockResolvedValue({ rows: [] });

      const result = await repository.delete('non-existent-id');

      expect(result).toBe(false);
      expect(mockPool.query).toHaveBeenCalledWith(
        'DELETE FROM questions WHERE id = $1 RETURNING id;',
        ['non-existent-id']
      );
    });
  });
});