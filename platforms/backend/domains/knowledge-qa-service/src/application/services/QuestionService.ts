import { Question, CreateQuestionInput, UpdateQuestionInput } from '@domain/models/Question';
import { QuestionRepository } from '@domain/repositories/QuestionRepository';
import { AIService } from '@infrastructure/ai/AIService';
import { trace } from '@observability/tracing';
import { incrementBusinessOperationCount, recordBusinessOperationDuration } from '@observability/metrics';

export class QuestionService {
  private aiService: AIService;
  
  constructor(
    private questionRepository: QuestionRepository
  ) {
    this.aiService = new AIService();
  }

  async createQuestion(input: CreateQuestionInput): Promise<Question> {
    return await trace('question.create', async () => {
      const startTime = Date.now();
      
      try {
        // Validate input
        if (!input.title || input.title.trim().length === 0) {
          throw new Error('Question title is required');
        }

        if (!input.body || input.body.trim().length === 0) {
          throw new Error('Question body is required');
        }

        // Create the question
        const question = await this.questionRepository.create(input);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('question.create');
        recordBusinessOperationDuration('question.create', duration);
        
        // Send event for analytics and notifications
        // This would typically be done via Kafka or similar messaging system
        
        return question;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('question.create.error');
        throw error;
      }
    });
  }

  async getQuestionById(id: string): Promise<Question | null> {
    return await trace('question.get', async () => {
      const startTime = Date.now();
      
      try {
        const question = await this.questionRepository.findById(id);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('question.get');
        recordBusinessOperationDuration('question.get', duration);
        
        return question;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('question.get.error');
        throw error;
      }
    });
  }

  async getQuestionsByAuthorId(authorId: string): Promise<Question[]> {
    return await trace('question.getByAuthor', async () => {
      const startTime = Date.now();
      
      try {
        const questions = await this.questionRepository.findByAuthorId(authorId);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('question.getByAuthor');
        recordBusinessOperationDuration('question.getByAuthor', duration);
        
        return questions;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('question.getByAuthor.error');
        throw error;
      }
    });
  }

  async getQuestionsByTopicId(topicId: string): Promise<Question[]> {
    return await trace('question.getByTopic', async () => {
      const startTime = Date.now();
      
      try {
        const questions = await this.questionRepository.findByTopicId(topicId);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('question.getByTopic');
        recordBusinessOperationDuration('question.getByTopic', duration);
        
        return questions;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('question.getByTopic.error');
        throw error;
      }
    });
  }

  async updateQuestion(input: UpdateQuestionInput): Promise<Question> {
    return await trace('question.update', async () => {
      const startTime = Date.now();
      
      try {
        const existingQuestion = await this.questionRepository.findById(input.id);
        if (!existingQuestion) {
          throw new Error(`Question with id ${input.id} not found`);
        }

        const question = await this.questionRepository.update(input);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('question.update');
        recordBusinessOperationDuration('question.update', duration);
        
        return question;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('question.update.error');
        throw error;
      }
    });
  }

  async deleteQuestion(id: string): Promise<boolean> {
    return await trace('question.delete', async () => {
      const startTime = Date.now();
      
      try {
        const existingQuestion = await this.questionRepository.findById(id);
        if (!existingQuestion) {
          throw new Error(`Question with id ${id} not found`);
        }

        const result = await this.questionRepository.delete(id);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('question.delete');
        recordBusinessOperationDuration('question.delete', duration);
        
        return result;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('question.delete.error');
        throw error;
      }
    });
  }

  async searchQuestions(query: string, limit: number = 10, offset: number = 0): Promise<Question[]> {
    return await trace('question.search', async () => {
      const startTime = Date.now();
      
      try {
        if (!query || query.trim().length === 0) {
          throw new Error('Search query is required');
        }

        const questions = await this.questionRepository.search(query, limit, offset);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('question.search');
        recordBusinessOperationDuration('question.search', duration);
        
        return questions;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('question.search.error');
        throw error;
      }
    });
  }

  async generateSummary(questionId: string): Promise<string> {
    return await trace('question.generateSummary', async () => {
      const startTime = Date.now();
      
      try {
        const question = await this.questionRepository.findById(questionId);
        if (!question) {
          throw new Error(`Question with id ${questionId} not found`);
        }

        // Generate summary using AI service
        const summary = await this.aiService.generateQuestionSummary(question.title, question.body);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('question.generateSummary');
        recordBusinessOperationDuration('question.generateSummary', duration);
        
        return summary;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('question.generateSummary.error');
        throw error;
      }
    });
  }
}