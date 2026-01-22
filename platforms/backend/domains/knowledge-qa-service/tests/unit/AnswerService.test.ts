import { AnswerService } from '../../src/application/services/AnswerService';
import { AnswerRepository } from '../../src/domain/repositories/AnswerRepository';
import { ReputationRepository } from '../../src/domain/repositories/ReputationRepository';
import { QuestionRepository } from '../../src/domain/repositories/QuestionRepository';

describe('AnswerService', () => {
  let answerService: AnswerService;
  let mockAnswerRepository: jest.Mocked<AnswerRepository>;
  let mockReputationRepository: jest.Mocked<ReputationRepository>;
  let mockQuestionRepository: jest.Mocked<QuestionRepository>;

  beforeEach(() => {
    mockAnswerRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByQuestionId: jest.fn(),
      findByAuthorId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      vote: jest.fn(),
      getScore: jest.fn()
    };

    mockReputationRepository = {
      findByUserId: jest.fn(),
      update: jest.fn(),
      getTopUsers: jest.fn(),
      incrementMetric: jest.fn()
    };

    mockQuestionRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByAuthorId: jest.fn(),
      findByTopicId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      search: jest.fn()
    };

    answerService = new AnswerService(mockAnswerRepository, mockReputationRepository, mockQuestionRepository);
  });

  describe('createAnswer', () => {
    it('should create an answer with valid input', async () => {
      const input = {
        questionId: 'question-123',
        authorId: 'user-456',
        body: 'This is a test answer'
      };

      const expectedAnswer = {
        id: 'answer-789',
        ...input,
        score: 0,
        isAccepted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockAnswerRepository.create.mockResolvedValue(expectedAnswer);
      mockReputationRepository.incrementMetric.mockResolvedValue({
        userId: 'user-456',
        score: 2,
        metrics: {
          questionsAsked: 0,
          answersGiven: 1,
          answersAccepted: 0,
          upvotesReceived: 0,
          downvotesReceived: 0,
          bestAnswers: 0
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const result = await answerService.createAnswer(input);

      expect(result).toEqual(expectedAnswer);
      expect(mockAnswerRepository.create).toHaveBeenCalledWith(input);
      expect(mockReputationRepository.incrementMetric).toHaveBeenCalledWith('user-456', 'answersGiven');
    });

    it('should throw an error if question ID is missing', async () => {
      const input = {
        questionId: '',
        authorId: 'user-456',
        body: 'This is a test answer'
      };

      await expect(answerService.createAnswer(input))
        .rejects
        .toThrow('Question ID is required');
    });

    it('should throw an error if author ID is missing', async () => {
      const input = {
        questionId: 'question-123',
        authorId: '',
        body: 'This is a test answer'
      };

      await expect(answerService.createAnswer(input))
        .rejects
        .toThrow('Author ID is required');
    });

    it('should throw an error if body is empty', async () => {
      const input = {
        questionId: 'question-123',
        authorId: 'user-456',
        body: ''
      };

      await expect(answerService.createAnswer(input))
        .rejects
        .toThrow('Answer body is required');
    });
  });

  describe('getAnswerById', () => {
    it('should retrieve an answer by ID', async () => {
      const answer = {
        id: 'answer-789',
        questionId: 'question-123',
        authorId: 'user-456',
        body: 'This is a test answer',
        score: 5,
        isAccepted: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockAnswerRepository.findById.mockResolvedValue(answer);

      const result = await answerService.getAnswerById('answer-789');

      expect(result).toEqual(answer);
      expect(mockAnswerRepository.findById).toHaveBeenCalledWith('answer-789');
    });

    it('should return null for non-existent answer', async () => {
      mockAnswerRepository.findById.mockResolvedValue(null);

      const result = await answerService.getAnswerById('non-existent-id');

      expect(result).toBeNull();
      expect(mockAnswerRepository.findById).toHaveBeenCalledWith('non-existent-id');
    });
  });

  describe('vote', () => {
    it('should record a vote and update score', async () => {
      const input = {
        answerId: 'answer-789',
        userId: 'user-123',
        value: 1 as const
      };

      const newScore = 6;

      const answer = {
        id: 'answer-789',
        questionId: 'question-123',
        authorId: 'user-456',
        body: 'This is a test answer',
        score: 5,
        isAccepted: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockAnswerRepository.vote.mockResolvedValue(newScore);
      mockAnswerRepository.findById.mockResolvedValue(answer);
      mockReputationRepository.incrementMetric.mockResolvedValue({
        userId: 'user-456',
        score: 3,
        metrics: {
          questionsAsked: 0,
          answersGiven: 1,
          answersAccepted: 0,
          upvotesReceived: 1,
          downvotesReceived: 0,
          bestAnswers: 0
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const result = await answerService.vote(input);

      expect(result).toEqual(newScore);
      expect(mockAnswerRepository.vote).toHaveBeenCalledWith(input);
      expect(mockReputationRepository.incrementMetric).toHaveBeenCalledWith('user-456', 'upvotesReceived');
    });

    it('should throw an error if answer ID is missing', async () => {
      const input = {
        answerId: '',
        userId: 'user-123',
        value: 1 as const
      };

      await expect(answerService.vote(input))
        .rejects
        .toThrow('Answer ID is required');
    });

    it('should throw an error if user ID is missing', async () => {
      const input = {
        answerId: 'answer-789',
        userId: '',
        value: 1 as const
      };

      await expect(answerService.vote(input))
        .rejects
        .toThrow('User ID is required');
    });

    it('should throw an error if vote value is invalid', async () => {
      const input = {
        answerId: 'answer-789',
        userId: 'user-123',
        value: 2 as any
      };

      await expect(answerService.vote(input))
        .rejects
        .toThrow('Vote value must be 1 (upvote) or -1 (downvote)');
    });
  });

  describe('acceptAnswer', () => {
    it('should accept an answer', async () => {
      const answer = {
        id: 'answer-789',
        questionId: 'question-123',
        authorId: 'user-456',
        body: 'This is a test answer',
        score: 5,
        isAccepted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const updatedAnswer = {
        ...answer,
        isAccepted: true
      };

      mockAnswerRepository.findById.mockResolvedValue(answer);
      mockAnswerRepository.update.mockResolvedValue(updatedAnswer);
      mockReputationRepository.incrementMetric.mockResolvedValue({
        userId: 'user-456',
        score: 10,
        metrics: {
          questionsAsked: 0,
          answersGiven: 1,
          answersAccepted: 1,
          upvotesReceived: 0,
          downvotesReceived: 0,
          bestAnswers: 1
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const question = {
        id: 'question-123',
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        status: 'published' as const,
        authorId: 'user-123', // Same author as the user accepting
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockQuestionRepository.findById.mockResolvedValue(question);

      const result = await answerService.acceptAnswer('answer-789', 'user-123');

      expect(result).toEqual(updatedAnswer);
      expect(mockAnswerRepository.findById).toHaveBeenCalledWith('answer-789');
      expect(mockAnswerRepository.update).toHaveBeenCalledWith({
        id: 'answer-789',
        isAccepted: true
      });
      expect(mockReputationRepository.incrementMetric).toHaveBeenCalledWith('user-456', 'answersAccepted');
      expect(mockReputationRepository.incrementMetric).toHaveBeenCalledWith('user-456', 'bestAnswers');
    });

    it('should throw an error if answer does not exist', async () => {
      mockAnswerRepository.findById.mockResolvedValue(null);

      await expect(answerService.acceptAnswer('non-existent-id', 'user-123'))
        .rejects
        .toThrow('Answer with id non-existent-id not found');
    });

    it('should throw an error if user is not the question author', async () => {
      const answer = {
        id: 'answer-789',
        questionId: 'question-123',
        authorId: 'user-456',
        body: 'This is a test answer',
        score: 5,
        isAccepted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const question = {
        id: 'question-123',
        title: 'Test Question',
        body: 'This is a test question',
        topics: ['test'],
        status: 'published' as const,
        authorId: 'user-789', // Different author
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockAnswerRepository.findById.mockResolvedValue(answer);
      mockQuestionRepository.findById.mockResolvedValue(question);

      await expect(answerService.acceptAnswer('answer-789', 'user-123'))
        .rejects
        .toThrow('Only the question author can accept an answer');
    });
  });
});