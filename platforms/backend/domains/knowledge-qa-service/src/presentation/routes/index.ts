import { FastifyInstance } from 'fastify';
import {
  QuestionController,
  AnswerController,
  ContentFormatController,
  TopicController,
  ReputationController
} from '@presentation/index';

// Import services
import {
  QuestionService,
  AnswerService,
  ContentFormatService,
  TopicService,
  ReputationService
} from '@application/index';

// Import repositories
import {
  PostgresQuestionRepository,
  PostgresAnswerRepository,
  PostgresContentFormatRepository,
  PostgresTopicRepository,
  PostgresReputationRepository
} from '@infrastructure/repositories';

export async function registerRoutes(app: FastifyInstance): Promise<void> {
  // Initialize repositories
  const questionRepository = new PostgresQuestionRepository();
  const answerRepository = new PostgresAnswerRepository();
  const contentFormatRepository = new PostgresContentFormatRepository();
  const topicRepository = new PostgresTopicRepository();
  const reputationRepository = new PostgresReputationRepository();
  
  // Initialize services
  const questionService = new QuestionService(questionRepository);
  const answerService = new AnswerService(answerRepository, reputationRepository, questionRepository);
  const contentFormatService = new ContentFormatService(contentFormatRepository);
  const topicService = new TopicService(topicRepository);
  const reputationService = new ReputationService(reputationRepository);
  
  // Initialize controllers
  const questionController = new QuestionController(questionService);
  const answerController = new AnswerController(answerService);
  const contentFormatController = new ContentFormatController(contentFormatService);
  const topicController = new TopicController(topicService);
  const reputationController = new ReputationController(reputationService);
  
  // Register routes
  await questionController.registerRoutes(app);
  await answerController.registerRoutes(app);
  await contentFormatController.registerRoutes(app);
  await topicController.registerRoutes(app);
  await reputationController.registerRoutes(app);
}