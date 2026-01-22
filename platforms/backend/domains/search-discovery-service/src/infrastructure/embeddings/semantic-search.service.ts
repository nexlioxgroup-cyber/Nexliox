import { Injectable, Logger } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { EmbeddingService } from './embedding.service';
import { VectorIndexEntity } from '../entities/vector-index.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';

export interface SearchableDocument {
  id: string;
  type: 'POST' | 'VIDEO' | 'ARTICLE' | 'PROFILE' | 'COMMUNITY' | 'JOB' | 'PRODUCT';
  title: string;
  description: string;
  content: string;
  userId: string;
  tags: string[];
  createdAt: Date;
  metadata?: Record<string, any>;
}

export interface SemanticSearchResult {
  id: string;
  type: string;
  title: string;
  description: string;
  score: number;
  userId: string;
  createdAt: Date;
  metadata?: Record<string, any>;
}

@Injectable()
export class SemanticSearchService {
  private readonly logger = new Logger(SemanticSearchService.name);

  constructor(
    @InjectRepository(VectorIndexEntity)
    private readonly vectorIndexRepository: Repository<VectorIndexEntity>,
    private readonly embeddingService: EmbeddingService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  /**
   * Index a document for semantic search
   */
  async indexDocument(document: SearchableDocument): Promise<void> {
    try {
      // Combine document text for embedding
      const textToEmbed = `${document.title} ${document.description} ${document.content} ${document.tags.join(' ')}`;

      // Generate embedding
      const embedding = await this.embeddingService.generateEmbedding(textToEmbed);

      // Store in vector index
      const vectorIndex = new VectorIndexEntity();
      vectorIndex.documentId = document.id;
      vectorIndex.documentType = document.type;
      vectorIndex.title = document.title;
      vectorIndex.description = document.description;
      vectorIndex.embedding = embedding;
      vectorIndex.userId = document.userId;
      vectorIndex.tags = document.tags;
      vectorIndex.metadata = document.metadata || {};
      vectorIndex.createdAt = document.createdAt;

      await this.vectorIndexRepository.save(vectorIndex);

      this.logger.debug(`Indexed document: ${document.id} (${document.type})`);

      // Publish event
      this.eventEmitter.emit('semantic.document.indexed', {
        documentId: document.id,
        documentType: document.type,
      });
    } catch (error) {
      this.logger.error(`Failed to index document ${document.id}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Batch index multiple documents
   */
  async batchIndexDocuments(documents: SearchableDocument[], batchSize: number = 10): Promise<void> {
    this.logger.log(`Starting batch indexing of ${documents.length} documents`);

    for (let i = 0; i < documents.length; i += batchSize) {
      const batch = documents.slice(i, i + batchSize);

      await Promise.allSettled(batch.map(doc => this.indexDocument(doc)));

      this.logger.log(
        `Indexed batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(documents.length / batchSize)}`,
      );
    }
  }

  /**
   * Perform semantic search
   */
  async semanticSearch(
    query: string,
    filters?: {
      types?: string[];
      userId?: string;
      tags?: string[];
      dateFrom?: Date;
      dateTo?: Date;
    },
    limit: number = 20,
    minScore: number = 0.5,
  ): Promise<SemanticSearchResult[]> {
    try {
      if (!query || query.trim().length === 0) {
        throw new Error('Query cannot be empty');
      }

      // Generate embedding for query
      const queryEmbedding = await this.embeddingService.generateEmbedding(query);

      // Fetch all indexed documents (in production, use vector database)
      let queryBuilder = this.vectorIndexRepository.createQueryBuilder('v');

      // Apply filters
      if (filters?.types && filters.types.length > 0) {
        queryBuilder = queryBuilder.andWhere('v.documentType IN (:types)', { types: filters.types });
      }

      if (filters?.userId) {
        queryBuilder = queryBuilder.andWhere('v.userId = :userId', { userId: filters.userId });
      }

      if (filters?.tags && filters.tags.length > 0) {
        queryBuilder = queryBuilder.andWhere('v.tags && :tags', { tags: filters.tags });
      }

      if (filters?.dateFrom) {
        queryBuilder = queryBuilder.andWhere('v.createdAt >= :dateFrom', { dateFrom: filters.dateFrom });
      }

      if (filters?.dateTo) {
        queryBuilder = queryBuilder.andWhere('v.createdAt <= :dateTo', { dateTo: filters.dateTo });
      }

      const allDocuments = await queryBuilder.getMany();

      // Calculate similarity scores
      const resultsWithScores = allDocuments
        .map(doc => ({
          ...doc,
          score: this.embeddingService.calculateSimilarity(queryEmbedding, doc.embedding),
        }))
        .filter(result => result.score >= minScore)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      // Format results
      const results: SemanticSearchResult[] = resultsWithScores.map(result => ({
        id: result.documentId,
        type: result.documentType,
        title: result.title,
        description: result.description,
        score: Math.round(result.score * 100) / 100, // Round to 2 decimals
        userId: result.userId,
        createdAt: result.createdAt,
        metadata: result.metadata,
      }));

      // Publish search event
      this.eventEmitter.emit('semantic.search.performed', {
        query,
        resultCount: results.length,
        topScore: results.length > 0 ? results[0].score : 0,
        filters,
      });

      this.logger.debug(`Semantic search for "${query}" returned ${results.length} results`);

      return results;
    } catch (error) {
      this.logger.error(`Semantic search failed: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find similar documents
   */
  async findSimilarDocuments(
    documentId: string,
    limit: number = 10,
    minScore: number = 0.6,
  ): Promise<SemanticSearchResult[]> {
    try {
      const document = await this.vectorIndexRepository.findOne({
        where: { documentId },
      });

      if (!document) {
        throw new Error(`Document not found: ${documentId}`);
      }

      // Find similar documents using embedding similarity
      const allDocuments = await this.vectorIndexRepository.find();

      const resultsWithScores = allDocuments
        .filter(doc => doc.documentId !== documentId) // Exclude the query document
        .map(doc => ({
          ...doc,
          score: this.embeddingService.calculateSimilarity(document.embedding, doc.embedding),
        }))
        .filter(result => result.score >= minScore)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      return resultsWithScores.map(result => ({
        id: result.documentId,
        type: result.documentType,
        title: result.title,
        description: result.description,
        score: Math.round(result.score * 100) / 100,
        userId: result.userId,
        createdAt: result.createdAt,
        metadata: result.metadata,
      }));
    } catch (error) {
      this.logger.error(`Failed to find similar documents: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update document index
   */
  async updateDocumentIndex(document: SearchableDocument): Promise<void> {
    try {
      // Delete old index
      await this.vectorIndexRepository.delete({ documentId: document.id });

      // Re-index document
      await this.indexDocument(document);

      this.logger.debug(`Updated index for document: ${document.id}`);

      this.eventEmitter.emit('semantic.document.updated', {
        documentId: document.id,
        documentType: document.type,
      });
    } catch (error) {
      this.logger.error(`Failed to update document index: ${error.message}`);
      throw error;
    }
  }

  /**
   * Remove document from index
   */
  async removeDocumentIndex(documentId: string): Promise<void> {
    try {
      await this.vectorIndexRepository.delete({ documentId });

      this.logger.debug(`Removed index for document: ${documentId}`);

      this.eventEmitter.emit('semantic.document.removed', { documentId });
    } catch (error) {
      this.logger.error(`Failed to remove document index: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get search statistics
   */
  async getSearchStatistics(): Promise<{
    totalIndexed: number;
    byType: Record<string, number>;
    oldestDocument: Date | null;
    newestDocument: Date | null;
  }> {
    const [documents, byTypeResults] = await Promise.all([
      this.vectorIndexRepository.find(),
      this.vectorIndexRepository
        .createQueryBuilder('v')
        .select('v.documentType, COUNT(*) as count')
        .groupBy('v.documentType')
        .getRawMany(),
    ]);

    const byType: Record<string, number> = {};
    byTypeResults.forEach(result => {
      byType[result.documentType] = parseInt(result.count, 10);
    });

    const dates = documents
      .map(d => d.createdAt)
      .filter(d => d instanceof Date);

    return {
      totalIndexed: documents.length,
      byType,
      oldestDocument: dates.length > 0 ? new Date(Math.min(...dates.map(d => d.getTime()))) : null,
      newestDocument: dates.length > 0 ? new Date(Math.max(...dates.map(d => d.getTime()))) : null,
    };
  }
}
