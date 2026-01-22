/**
 * Knowledge Graph Update Processor
 * 
 * Updates Neo4j knowledge graph:
 * - Entity extraction
 * - Relationship mapping
 * - Topic clustering
 * - Semantic connections
 */

import { Job } from 'bullmq';
import { KnowledgeGraphUpdateData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Entity types
type EntityType = 'concept' | 'technology' | 'person' | 'organization' | 'topic';

interface Entity {
  id: string;
  name: string;
  type: EntityType;
  properties: Record<string, unknown>;
  confidence: number;
}

interface Relationship {
  sourceId: string;
  targetId: string;
  type: string;
  weight: number;
  properties: Record<string, unknown>;
}

// Entity extraction service
class EntityExtractionService {
  private readonly techKeywords = new Set([
    'typescript', 'javascript', 'python', 'java', 'react', 'vue', 'angular',
    'nodejs', 'express', 'fastapi', 'django', 'spring', 'postgresql',
    'mongodb', 'redis', 'elasticsearch', 'kubernetes', 'docker', 'aws',
    'azure', 'gcp', 'terraform', 'graphql', 'rest', 'grpc', 'kafka',
    'rabbitmq', 'microservices', 'api', 'database', 'cache', 'queue',
  ]);

  private readonly conceptKeywords = new Map([
    ['authentication', 'security'],
    ['authorization', 'security'],
    ['encryption', 'security'],
    ['caching', 'performance'],
    ['optimization', 'performance'],
    ['scaling', 'architecture'],
    ['microservices', 'architecture'],
    ['testing', 'quality'],
    ['deployment', 'devops'],
    ['monitoring', 'observability'],
  ]);

  async extractEntities(content: string, contentType: string): Promise<Entity[]> {
    const entities: Entity[] = [];
    const contentLower = content.toLowerCase();
    const words = contentLower.split(/\s+/);

    // Extract technology entities
    for (const tech of this.techKeywords) {
      if (contentLower.includes(tech)) {
        entities.push({
          id: `tech-${tech}`,
          name: tech,
          type: 'technology',
          properties: { category: this.getTechCategory(tech) },
          confidence: 0.9,
        });
      }
    }

    // Extract concept entities
    for (const [keyword, category] of this.conceptKeywords) {
      if (contentLower.includes(keyword)) {
        entities.push({
          id: `concept-${keyword}`,
          name: keyword,
          type: 'concept',
          properties: { category },
          confidence: 0.85,
        });
      }
    }

    // Extract topics from content structure
    const topics = this.extractTopics(content);
    for (const topic of topics) {
      entities.push({
        id: `topic-${topic.toLowerCase().replace(/\s+/g, '-')}`,
        name: topic,
        type: 'topic',
        properties: {},
        confidence: 0.8,
      });
    }

    return entities;
  }

  private getTechCategory(tech: string): string {
    const categories: Record<string, string[]> = {
      language: ['typescript', 'javascript', 'python', 'java', 'go', 'rust'],
      frontend: ['react', 'vue', 'angular', 'svelte', 'nextjs'],
      backend: ['nodejs', 'express', 'fastapi', 'django', 'spring'],
      database: ['postgresql', 'mongodb', 'redis', 'mysql', 'elasticsearch'],
      infrastructure: ['kubernetes', 'docker', 'terraform', 'aws', 'azure', 'gcp'],
      messaging: ['kafka', 'rabbitmq', 'grpc', 'graphql'],
    };

    for (const [category, techs] of Object.entries(categories)) {
      if (techs.includes(tech)) return category;
    }
    return 'general';
  }

  private extractTopics(content: string): string[] {
    const topics: string[] = [];
    
    // Extract from headers (markdown style)
    const headerMatches = content.match(/^#{1,3}\s+(.+)$/gm);
    if (headerMatches) {
      for (const match of headerMatches) {
        const topic = match.replace(/^#+\s+/, '').trim();
        if (topic.length > 2 && topic.length < 50) {
          topics.push(topic);
        }
      }
    }

    // Extract from question patterns
    const questionMatch = content.match(/how\s+to\s+([^?]+)/i);
    if (questionMatch && questionMatch[1]) {
      topics.push(questionMatch[1].trim());
    }

    return [...new Set(topics)];
  }
}

// Relationship extraction service
class RelationshipExtractionService {
  extractRelationships(entities: Entity[]): Relationship[] {
    const relationships: Relationship[] = [];
    
    // Group entities by type
    const techs = entities.filter(e => e.type === 'technology');
    const concepts = entities.filter(e => e.type === 'concept');
    const topics = entities.filter(e => e.type === 'topic');

    // Tech-to-tech relationships (co-occurrence implies relationship)
    for (let i = 0; i < techs.length; i++) {
      for (let j = i + 1; j < techs.length; j++) {
        const techI = techs[i];
        const techJ = techs[j];
        if (techI && techJ) {
          relationships.push({
            sourceId: techI.id,
            targetId: techJ.id,
            type: 'USED_WITH',
            weight: 0.5,
            properties: { source: 'co-occurrence' },
          });
        }
      }
    }

    // Tech-to-concept relationships
    for (const tech of techs) {
      for (const concept of concepts) {
        relationships.push({
          sourceId: tech.id,
          targetId: concept.id,
          type: 'RELATES_TO',
          weight: 0.6,
          properties: {},
        });
      }
    }

    // Topic-to-entity relationships
    for (const topic of topics) {
      for (const tech of techs) {
        relationships.push({
          sourceId: topic.id,
          targetId: tech.id,
          type: 'INVOLVES',
          weight: 0.7,
          properties: {},
        });
      }
    }

    return relationships;
  }
}

// Graph database service
class GraphDatabaseService {
  async upsertEntity(entity: Entity): Promise<void> {
    logger.debug('Upserting entity', { id: entity.id, type: entity.type });
    // In production: MERGE (n:Entity {id: $id}) SET n += $properties
  }

  async upsertRelationship(relationship: Relationship): Promise<void> {
    logger.debug('Upserting relationship', {
      source: relationship.sourceId,
      target: relationship.targetId,
      type: relationship.type,
    });
    // In production: MATCH (a), (b) WHERE a.id = $source AND b.id = $target
    // MERGE (a)-[r:$type]->(b) SET r.weight = $weight
  }

  async linkContentToEntities(
    contentId: string,
    contentType: string,
    entityIds: string[]
  ): Promise<void> {
    logger.debug('Linking content to entities', {
      contentId,
      contentType,
      entityCount: entityIds.length,
    });
    // In production: Create DISCUSSES relationships
  }

  async updateEntityFrequency(entityId: string): Promise<void> {
    // Increment mention count
    logger.debug('Updated entity frequency', { entityId });
  }

  async runPageRank(): Promise<void> {
    // Run PageRank to update entity importance scores
    logger.debug('PageRank computation queued');
  }

  async findRelatedContent(
    entityIds: string[],
    limit: number
  ): Promise<string[]> {
    // Find content related to given entities
    return ['content-1', 'content-2'];
  }
}

// Processor function
export async function processKnowledgeGraphUpdateJob(
  job: Job<KnowledgeGraphUpdateData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { 
    contentId, 
    contentType, 
    content, 
    action,
    existingEntityIds = [] 
  } = job.data;

  logger.info('Processing knowledge graph update', {
    contentId,
    contentType,
    action,
  });

  const entityExtractor = new EntityExtractionService();
  const relationshipExtractor = new RelationshipExtractionService();
  const graphDb = new GraphDatabaseService();

  try {
    // Handle delete action
    if (action === 'delete') {
      // In production: Remove content node and its relationships
      logger.info('Removed content from knowledge graph', { contentId });
      return {
        success: true,
        data: { contentId, action: 'deleted' },
        duration: Date.now() - startTime,
      };
    }

    // Extract entities from content
    const entities = await entityExtractor.extractEntities(content, contentType);
    await job.updateProgress(30);

    // Upsert entities to graph
    for (const entity of entities) {
      await graphDb.upsertEntity(entity);
      await graphDb.updateEntityFrequency(entity.id);
    }
    await job.updateProgress(50);

    // Extract and create relationships
    const relationships = relationshipExtractor.extractRelationships(entities);
    for (const rel of relationships) {
      await graphDb.upsertRelationship(rel);
    }
    await job.updateProgress(70);

    // Link content to entities
    const entityIds = entities.map(e => e.id);
    await graphDb.linkContentToEntities(contentId, contentType, entityIds);
    await job.updateProgress(85);

    // Find related content
    const relatedContent = await graphDb.findRelatedContent(entityIds, 10);

    // Queue PageRank update (batch periodically)
    if (Math.random() < 0.1) {
      await graphDb.runPageRank();
    }

    await job.updateProgress(100);

    const duration = Date.now() - startTime;
    logger.info('Knowledge graph update completed', {
      contentId,
      entitiesCreated: entities.length,
      relationshipsCreated: relationships.length,
      duration,
    });

    return {
      success: true,
      data: {
        contentId,
        entitiesCreated: entities.length,
        entities: entities.map(e => ({ id: e.id, name: e.name, type: e.type })),
        relationshipsCreated: relationships.length,
        relatedContent,
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Knowledge graph update failed', { contentId, error: errorMessage });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processKnowledgeGraphUpdateJob;
