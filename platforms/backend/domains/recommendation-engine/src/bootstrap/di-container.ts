import { Pool } from 'pg';
import { Redis } from 'ioredis';
import { RecommendationService } from '../application/services/RecommendationService';
import { RecommendationServiceImpl } from '../application/services/RecommendationServiceImpl';
import { RecommendationRepository } from '../domain/repositories/RecommendationRepository';
import { ContentItemRepository } from '../domain/repositories/ContentItemRepository';
import { UserPreferenceRepository } from '../domain/repositories/UserPreferenceRepository';
import { AlgorithmModelRepository } from '../domain/repositories/AlgorithmModelRepository';
import { PostgreSQLRecommendationRepository } from '../infrastructure/repositories/PostgreSQLRecommendationRepository';
import { PostgreSQLContentItemRepository } from '../infrastructure/repositories/PostgreSQLContentItemRepository';
import { PostgreSQLUserPreferenceRepository } from '../infrastructure/repositories/PostgreSQLUserPreferenceRepository';
import { PostgreSQLAlgorithmModelRepository } from '../infrastructure/repositories/PostgreSQLAlgorithmModelRepository';

export interface Container {
  recommendationService: RecommendationService;
  recommendationRepository: RecommendationRepository;
  contentItemRepository: ContentItemRepository;
  userPreferenceRepository: UserPreferenceRepository;
  algorithmModelRepository: AlgorithmModelRepository;
}

export function createContainer(db: Pool, redis: Redis): Container {
  // Repositories
  const recommendationRepository = new PostgreSQLRecommendationRepository(db);
  const contentItemRepository = new PostgreSQLContentItemRepository(db);
  const userPreferenceRepository = new PostgreSQLUserPreferenceRepository(db);
  const algorithmModelRepository = new PostgreSQLAlgorithmModelRepository(db);
  
  // Services
  const recommendationService = new RecommendationServiceImpl(
    recommendationRepository,
    contentItemRepository,
    userPreferenceRepository
  );
  
  return {
    recommendationService,
    recommendationRepository,
    contentItemRepository,
    userPreferenceRepository,
    algorithmModelRepository
  };
}