import { QuestionService } from '../../src/application/services/QuestionService';
import { QuestionRepository } from '../../src/domain/repositories/QuestionRepository';

describe('QuestionService', () => {
  let questionService: QuestionService;
  let mockQuestionRepository: jest.Mocked<QuestionRepository>;

  beforeEach(() => {
    mockQuestionRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByAuthorId: jest.fn(),
      findByTopicId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      search: jest.fn()
    };

    questionService = new QuestionService(mockQuestionRepository);
  });

  describe('createQuestion', () => {
    it('should create a question with valid input', async () => {
      const input = {
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        authorId: 'user-123'
      };

      const expectedQuestion = {
        id: 'question-123',
        ...input,
        status: 'published' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockQuestionRepository.create.mockResolvedValue(expectedQuestion);

      const result = await questionService.createQuestion(input);

      expect(result).toEqual(expectedQuestion);
      expect(mockQuestionRepository.create).toHaveBeenCalledWith(input);
    });

    it('should throw an error if title is empty', async () => {
      const input = {
        title: '',
        body: 'This is a test question',
        topics: ['test'],
        authorId: 'user-123'
      };

      await expect(questionService.createQuestion(input))
        .rejects
        .toThrow('Question title is required');
    });

    it('should throw an error if body is empty', async () => {
      const input = {
        title: 'Test Question',
        body: '',
        topics: ['test'],
        authorId: 'user-123'
      };

      await expect(questionService.createQuestion(input))
        .rejects
        .toThrow('Question body is required');
    });
  });

  describe('getQuestionById', () => {
    it('should retrieve a question by ID', async () => {
      const question = {
        id: 'question-123',
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        status: 'published' as const,
        authorId: 'user-123',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockQuestionRepository.findById.mockResolvedValue(question);

      const result = await questionService.getQuestionById('question-123');

      expect(result).toEqual(question);
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('question-123');
    });

    it('should return null for non-existent question', async () => {
      mockQuestionRepository.findById.mockResolvedValue(null);

      const result = await questionService.getQuestionById('non-existent-id');

      expect(result).toBeNull();
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('non-existent-id');
    });
  });

  describe('updateQuestion', () => {
    it('should update a question with valid input', async () => {
      const existingQuestion = {
        id: 'question-123',
        title: 'Original Question',
        body: 'This is the original question',
        topics: ['original'],
        status: 'published' as const,
        authorId: 'user-123',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const updatedQuestion = {
        ...existingQuestion,
        title: 'Updated Question'
      };

      const input = {
        id: 'question-123',
        title: 'Updated Question'
      };

      mockQuestionRepository.findById.mockResolvedValue(existingQuestion);
      mockQuestionRepository.update.mockResolvedValue(updatedQuestion);

      const result = await questionService.updateQuestion(input);

      expect(result).toEqual(updatedQuestion);
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('question-123');
      expect(mockQuestionRepository.update).toHaveBeenCalledWith(input);
    });

    it('should throw an error if question does not exist', async () => {
      const input = {
        id: 'non-existent-id',
        title: 'Updated Question'
      };

      mockQuestionRepository.findById.mockResolvedValue(null);

      await expect(questionService.updateQuestion(input))
        .rejects
        .toThrow('Question with id non-existent-id not found');
    });
  });

  describe('deleteQuestion', () => {
    it('should delete a question that exists', async () => {
      const existingQuestion = {
        id: 'question-123',
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        status: 'published' as const,
        authorId: 'user-123',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockQuestionRepository.findById.mockResolvedValue(existingQuestion);
      mockQuestionRepository.delete.mockResolvedValue(true);

      const result = await questionService.deleteQuestion('question-123');

      expect(result).toBe(true);
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('question-123');
      expect(mockQuestionRepository.delete).toHaveBeenCalledWith('question-123');
    });

    it('should throw an error if question does not exist', async () => {
      mockQuestionRepository.findById.mockResolvedValue(null);

      await expect(questionService.deleteQuestion('non-existent-id'))
        .rejects
        .toThrow('Question with id non-existent-id not found');
    });
  });

  describe('searchQuestions', () => {
    it('should search questions with valid query', async () => {
      const questions = [
        {
          id: 'question-123',
          title: 'Test Question',
          body: 'This is a test question',
          topics: ['test'],
          status: 'published' as const,
          authorId: 'user-123',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockQuestionRepository.search.mockResolvedValue(questions);

      const result = await questionService.searchQuestions('test', 10, 0);

      expect(result).toEqual(questions);
      expect(mockQuestionRepository.search).toHaveBeenCalledWith('test', 10, 0);
    });

    it('should throw an error if query is empty', async () => {
      await expect(questionService.searchQuestions('', 10, 0))
        .rejects
        .toThrow('Search query is required');
    });
  });

  describe('generateSummary', () => {
    it('should generate a summary for an existing question', async () => {
      const question = {
        id: 'question-123',
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        status: 'published' as const,
        authorId: 'user-123',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const summary = 'Test Question\n\nThis is a test question This is a concise question that needs clarification.';

      mockQuestionRepository.findById.mockResolvedValue(question);

      const result = await questionService.generateSummary('question-123');

      expect(result).toEqual(summary);
      expect(mockQuestionRepository.findById).toHaveBeenCalledWith('question-123');
    });

    it('should throw an error if question does not exist', async () => {
      mockQuestionRepository.findById.mockResolvedValue(null);

      await expect(questionService.generateSummary('non-existent-id'))
        .rejects
        .toThrow('Question with id non-existent-id not found');
    });
  });
});