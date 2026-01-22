import { Answer, CreateAnswerInput, UpdateAnswerInput, VoteInput } from '@domain/models/Answer';
import { AnswerRepository } from '@domain/repositories/AnswerRepository';
import { ReputationRepository } from '@domain/repositories/ReputationRepository';
import { QuestionRepository } from '@domain/repositories/QuestionRepository';
import { AIService } from '@infrastructure/ai/AIService';
import { trace } from '@observability/tracing';
import { incrementBusinessOperationCount, recordBusinessOperationDuration } from '@observability/metrics';

export class AnswerService {
  private aiService: AIService;
  
  constructor(
    private answerRepository: AnswerRepository,
    private reputationRepository: ReputationRepository,
    private questionRepository: QuestionRepository
  ) {
    this.aiService = new AIService();
  }

  async createAnswer(input: CreateAnswerInput): Promise<Answer> {
    return await trace('answer.create', async () => {
      const startTime = Date.now();
      
      try {
        // Validate input
        if (!input.questionId) {
          throw new Error('Question ID is required');
        }

        if (!input.authorId) {
          throw new Error('Author ID is required');
        }

        if (!input.body || input.body.trim().length === 0) {
          throw new Error('Answer body is required');
        }

        // Set default content format if not provided
        if (!input.contentFormat) {
          input.contentFormat = 'standard';
        }
        
        // For living posts, check if there's an existing answer to this question
        // and create a new version if needed
        if (input.contentFormat === 'story' || input.contentFormat === 'interactive') {
          // Get existing answers for this question
          const existingAnswers = await this.answerRepository.findByQuestionId(input.questionId);
          
          // If there are existing answers of the same format, create as a new version
          const existingVersionedAnswer = existingAnswers.find(
            (ans: Answer) => ans.contentFormat === input.contentFormat && ans.parentAnswerId === null
          );
          
          if (existingVersionedAnswer) {
            // Create a new version with reference to the parent answer
            input.parentAnswerId = existingVersionedAnswer.id;
            input.version = existingVersionedAnswer.version + 1;
          } else {
            // First version, no parent
            input.version = 1;
          }
        } else {
          // Standard answer, default to version 1 with no parent
          input.version = input.version || 1;
        }

        // Create the answer
        const answer = await this.answerRepository.create(input);
        
        // Update reputation for the author
        await this.reputationRepository.incrementMetric(input.authorId, 'answersGiven');
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.create');
        recordBusinessOperationDuration('answer.create', duration);
        
        // Send event for analytics and notifications
        // This would typically be done via Kafka or similar messaging system
        
        return answer;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.create.error');
        throw error;
      }
    });
  }

  async getAnswerById(id: string): Promise<Answer | null> {
    return await trace('answer.get', async () => {
      const startTime = Date.now();
      
      try {
        const answer = await this.answerRepository.findById(id);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.get');
        recordBusinessOperationDuration('answer.get', duration);
        
        return answer;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.get.error');
        throw error;
      }
    });
  }

  async getAnswersByQuestionId(questionId: string): Promise<Answer[]> {
    return await trace('answer.getByQuestion', async () => {
      const startTime = Date.now();
      
      try {
        const answers = await this.answerRepository.findByQuestionId(questionId);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.getByQuestion');
        recordBusinessOperationDuration('answer.getByQuestion', duration);
        
        return answers;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.getByQuestion.error');
        throw error;
      }
    });
  }

  async getAnswersByAuthorId(authorId: string): Promise<Answer[]> {
    return await trace('answer.getByAuthor', async () => {
      const startTime = Date.now();
      
      try {
        const answers = await this.answerRepository.findByAuthorId(authorId);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.getByAuthor');
        recordBusinessOperationDuration('answer.getByAuthor', duration);
        
        return answers;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.getByAuthor.error');
        throw error;
      }
    });
  }

  async getAnswerVersions(answerId: string): Promise<Answer[]> {
    return await trace('answer.getVersions', async () => {
      const startTime = Date.now();
      
      try {
        // Get the initial answer
        const initialAnswer = await this.answerRepository.findById(answerId);
        if (!initialAnswer) {
          throw new Error(`Answer with id ${answerId} not found`);
        }
        
        // If this is already a child answer, find the root parent
        let rootAnswerId = answerId;
        if (initialAnswer.parentAnswerId) {
          // Find the root parent by traversing up the chain
          let currentAnswer = initialAnswer;
          while (currentAnswer.parentAnswerId) {
            const parentAnswer = await this.answerRepository.findById(currentAnswer.parentAnswerId);
            if (!parentAnswer) break;
            currentAnswer = parentAnswer;
            rootAnswerId = parentAnswer.id;
          }
        }
        
        // Now find all versions of this answer chain
        const allAnswers = await this.answerRepository.findByQuestionId(initialAnswer.questionId);
        const answerVersions = allAnswers.filter(
          (answer: Answer) => 
            answer.id === rootAnswerId || 
            answer.parentAnswerId === rootAnswerId ||
            this.isPartOfAnswerChain(answer, rootAnswerId, allAnswers)
        ).sort((a: Answer, b: Answer) => a.version - b.version); // Sort by version number
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.getVersions');
        recordBusinessOperationDuration('answer.getVersions', duration);
        
        return answerVersions;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.getVersions.error');
        throw error;
      }
    });
  }

  // Helper method to check if an answer is part of a chain starting from rootAnswerId
  private isPartOfAnswerChain(answer: Answer, rootAnswerId: string, allAnswers: Answer[]): boolean {
    if (!answer.parentAnswerId) return false;
    
    if (answer.parentAnswerId === rootAnswerId) return true;
    
    // Find parent and check if it's part of the chain
    const parentAnswer = allAnswers.find(a => a.id === answer.parentAnswerId);
    if (!parentAnswer) return false;
    
    if (parentAnswer.id === rootAnswerId) return true;
    
    return this.isPartOfAnswerChain(parentAnswer, rootAnswerId, allAnswers);
  }

  async updateAnswer(input: UpdateAnswerInput): Promise<Answer> {
    return await trace('answer.update', async () => {
      const startTime = Date.now();
      
      try {
        const existingAnswer = await this.answerRepository.findById(input.id);
        if (!existingAnswer) {
          throw new Error(`Answer with id ${input.id} not found`);
        }

        const answer = await this.answerRepository.update(input);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.update');
        recordBusinessOperationDuration('answer.update', duration);
        
        return answer;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.update.error');
        throw error;
      }
    });
  }

  async deleteAnswer(id: string): Promise<boolean> {
    return await trace('answer.delete', async () => {
      const startTime = Date.now();
      
      try {
        const existingAnswer = await this.answerRepository.findById(id);
        if (!existingAnswer) {
          throw new Error(`Answer with id ${id} not found`);
        }

        const result = await this.answerRepository.delete(id);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.delete');
        recordBusinessOperationDuration('answer.delete', duration);
        
        return result;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.delete.error');
        throw error;
      }
    });
  }

  async vote(input: VoteInput): Promise<number> {
    return await trace('answer.vote', async () => {
      const startTime = Date.now();
      
      try {
        // Validate input
        if (!input.answerId) {
          throw new Error('Answer ID is required');
        }

        if (!input.userId) {
          throw new Error('User ID is required');
        }

        if (input.value !== 1 && input.value !== -1) {
          throw new Error('Vote value must be 1 (upvote) or -1 (downvote)');
        }

        // Record the vote and get new score
        const newScore = await this.answerRepository.vote(input);
        
        // Update reputation for the answer author
        const answer = await this.answerRepository.findById(input.answerId);
        if (answer) {
          if (input.value === 1) {
            await this.reputationRepository.incrementMetric(answer.authorId, 'upvotesReceived');
          } else {
            await this.reputationRepository.incrementMetric(answer.authorId, 'downvotesReceived');
          }
        }
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.vote');
        recordBusinessOperationDuration('answer.vote', duration);
        
        return newScore;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.vote.error');
        throw error;
      }
    });
  }

  async acceptAnswer(answerId: string, userId: string): Promise<Answer> {
    return await trace('answer.accept', async () => {
      const startTime = Date.now();
      
      try {
        const answer = await this.answerRepository.findById(answerId);
        if (!answer) {
          throw new Error(`Answer with id ${answerId} not found`);
        }

        // Only the question author can accept an answer
        // First, get the question to verify the user is the author
        const question = await this.questionRepository.findById(answer.questionId);
        if (!question) {
          throw new Error(`Question with id ${answer.questionId} not found`);
        }
        
        if (question.authorId !== userId) {
          throw new Error('Only the question author can accept an answer');
        }
        
        const updatedAnswer = await this.answerRepository.update({
          id: answerId,
          isAccepted: true
        });
        
        // Update reputation for the answer author
        await this.reputationRepository.incrementMetric(answer.authorId, 'answersAccepted');
        await this.reputationRepository.incrementMetric(answer.authorId, 'bestAnswers');
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.accept');
        recordBusinessOperationDuration('answer.accept', duration);
        
        return updatedAnswer;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.accept.error');
        throw error;
      }
    });
  }

  async generateSuggestedAnswer(questionId: string): Promise<string> {
    return await trace('answer.generateSuggested', async () => {
      const startTime = Date.now();
      
      try {
        // Fetch the question to get context for AI generation
        const question = await this.questionRepository.findById(questionId);
        if (!question) {
          throw new Error(`Question with id ${questionId} not found`);
        }
        
        // Generate suggested answer using AI service
        const suggestedAnswer = await this.aiService.generateSuggestedAnswer(question.title, question.body);
        
        // Record metrics
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('answer.generateSuggested');
        recordBusinessOperationDuration('answer.generateSuggested', duration);
        
        return suggestedAnswer;
      } catch (error) {
        // Record error metrics
        incrementBusinessOperationCount('answer.generateSuggested.error');
        throw error;
      }
    });
  }
}