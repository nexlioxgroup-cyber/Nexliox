import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { PostgreSQLCommentRepository } from '../../src/infrastructure/repositories/PostgreSQLCommentRepository';

// Mock database pool
const mockDbPool: any = {
  query: jest.fn()
};

describe('AdvancedComment Integration', () => {
  let commentRepository: PostgreSQLCommentRepository;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Initialize repository
    commentRepository = new PostgreSQLCommentRepository(mockDbPool);
  });

  describe('Repository Methods', () => {
    it('should have advanced comment methods', () => {
      expect(typeof commentRepository.addLikeReason).toBe('function');
      expect(typeof commentRepository.addDislikeReason).toBe('function');
      expect(typeof commentRepository.addOpinion).toBe('function');
      expect(typeof commentRepository.getAdvancedCommentById).toBe('function');
    });
  });
});