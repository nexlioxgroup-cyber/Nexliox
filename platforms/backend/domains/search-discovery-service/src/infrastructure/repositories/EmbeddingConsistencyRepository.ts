import { Pool } from 'pg';
import { EmbeddingConsistencyCheck, EmbeddingConsistencyDetail, EmbeddingSample } from '@domain/models/EmbeddingConsistency';

export class EmbeddingConsistencyRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Create a new embedding consistency check
   * @param check Embedding consistency check to create
   * @returns Created embedding consistency check
   */
  async createConsistencyCheck(check: Omit<EmbeddingConsistencyCheck, 'id' | 'createdAt' | 'updatedAt' | 'details'>): Promise<EmbeddingConsistencyCheck> {
    const query = `
      INSERT INTO embedding_consistency_checks (
        model_name, model_version, reference_model_name, reference_model_version,
        status, start_time, total_samples, processed_samples, failed_samples,
        consistency_score, threshold, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    
    const values = [
      check.modelName,
      check.modelVersion,
      check.referenceModelName,
      check.referenceModelVersion,
      check.status,
      check.startTime,
      check.totalSamples,
      check.processedSamples,
      check.failedSamples,
      check.consistencyScore,
      check.threshold,
      check.createdBy,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapConsistencyCheckRow(result.rows[0]);
  }

  /**
   * Get an embedding consistency check by ID
   * @param id Embedding consistency check ID
   * @returns Embedding consistency check or null if not found
   */
  async getConsistencyCheck(id: string): Promise<EmbeddingConsistencyCheck | null> {
    const query = 'SELECT * FROM embedding_consistency_checks WHERE id = $1';
    const values = [id];
    
    const result = await this.pool.query(query, values);
    if (result.rows.length === 0) {
      return null;
    }
    
    const check = this.mapConsistencyCheckRow(result.rows[0]);
    check.details = await this.getConsistencyDetails(id);
    
    return check;
  }

  /**
   * Update an embedding consistency check
   * @param check Embedding consistency check to update
   * @returns Updated embedding consistency check
   */
  async updateConsistencyCheck(check: EmbeddingConsistencyCheck): Promise<EmbeddingConsistencyCheck> {
    const query = `
      UPDATE embedding_consistency_checks SET
        model_name = $1, model_version = $2, reference_model_name = $3, reference_model_version = $4,
        status = $5, start_time = $6, end_time = $7, total_samples = $8, processed_samples = $9,
        failed_samples = $10, consistency_score = $11, threshold = $12, created_by = $13, updated_at = $14
      WHERE id = $15
      RETURNING *
    `;
    
    const values = [
      check.modelName,
      check.modelVersion,
      check.referenceModelName,
      check.referenceModelVersion,
      check.status,
      check.startTime,
      check.endTime,
      check.totalSamples,
      check.processedSamples,
      check.failedSamples,
      check.consistencyScore,
      check.threshold,
      check.createdBy,
      check.updatedAt,
      check.id,
    ];
    
    const result = await this.pool.query(query, values);
    const updatedCheck = this.mapConsistencyCheckRow(result.rows[0]);
    updatedCheck.details = await this.getConsistencyDetails(check.id);
    
    return updatedCheck;
  }

  /**
   * Create an embedding consistency detail
   * @param detail Embedding consistency detail to create
   * @returns Created embedding consistency detail
   */
  async createConsistencyDetail(detail: Omit<EmbeddingConsistencyDetail, 'id'>): Promise<EmbeddingConsistencyDetail> {
    const query = `
      INSERT INTO embedding_consistency_details (
        consistency_check_id, sample_id, reference_embedding, test_embedding,
        similarity, status, error_message
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      detail.consistencyCheckId,
      detail.sampleId,
      JSON.stringify(detail.referenceEmbedding),
      JSON.stringify(detail.testEmbedding),
      detail.similarity,
      detail.status,
      detail.errorMessage,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapConsistencyDetailRow(result.rows[0]);
  }

  /**
   * Get embedding consistency details for a check
   * @param consistencyCheckId Consistency check ID
   * @param status Optional status filter
   * @returns Array of embedding consistency details
   */
  async getConsistencyDetails(consistencyCheckId: string, status?: EmbeddingConsistencyDetail['status']): Promise<EmbeddingConsistencyDetail[]> {
    let query = 'SELECT * FROM embedding_consistency_details WHERE consistency_check_id = $1';
    const values = [consistencyCheckId];
    
    if (status) {
      query += ' AND status = $2';
      values.push(status);
    }
    
    query += ' ORDER BY id';
    
    const result = await this.pool.query(query, values);
    return result.rows.map(row => this.mapConsistencyDetailRow(row));
  }

  /**
   * Update an embedding consistency detail
   * @param detail Embedding consistency detail to update
   * @returns Updated embedding consistency detail
   */
  async updateConsistencyDetail(detail: EmbeddingConsistencyDetail): Promise<EmbeddingConsistencyDetail> {
    const query = `
      UPDATE embedding_consistency_details SET
        consistency_check_id = $1, sample_id = $2, reference_embedding = $3, test_embedding = $4,
        similarity = $5, status = $6, error_message = $7, processed_at = $8
      WHERE id = $9
      RETURNING *
    `;
    
    const values = [
      detail.consistencyCheckId,
      detail.sampleId,
      JSON.stringify(detail.referenceEmbedding),
      JSON.stringify(detail.testEmbedding),
      detail.similarity,
      detail.status,
      detail.errorMessage,
      detail.processedAt,
      detail.id,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapConsistencyDetailRow(result.rows[0]);
  }

  /**
   * Get embedding samples for consistency checking
   * @param limit Maximum number of samples to return
   * @returns Array of embedding samples
   */
  async getEmbeddingSamples(limit: number = 1000): Promise<EmbeddingSample[]> {
    const query = 'SELECT * FROM embedding_samples ORDER BY created_at LIMIT $1';
    const values = [limit];
    
    const result = await this.pool.query(query, values);
    return result.rows.map(row => this.mapEmbeddingSampleRow(row));
  }

  /**
   * Create an embedding sample
   * @param sample Embedding sample to create
   * @returns Created embedding sample
   */
  async createEmbeddingSample(sample: Omit<EmbeddingSample, 'id'>): Promise<EmbeddingSample> {
    const query = `
      INSERT INTO embedding_samples (text, metadata)
      VALUES ($1, $2)
      RETURNING *
    `;
    
    const values = [
      sample.text,
      JSON.stringify(sample.metadata),
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapEmbeddingSampleRow(result.rows[0]);
  }

  /**
   * Map database row to EmbeddingConsistencyCheck
   * @param row Database row
   * @returns EmbeddingConsistencyCheck
   */
  private mapConsistencyCheckRow(row: any): EmbeddingConsistencyCheck {
    return {
      id: row.id,
      modelName: row.model_name,
      modelVersion: row.model_version,
      referenceModelName: row.reference_model_name,
      referenceModelVersion: row.reference_model_version,
      status: row.status,
      startTime: new Date(row.start_time),
      endTime: row.end_time ? new Date(row.end_time) : undefined,
      totalSamples: row.total_samples,
      processedSamples: row.processed_samples,
      failedSamples: row.failed_samples,
      consistencyScore: row.consistency_score,
      threshold: row.threshold,
      details: [], // Will be populated separately
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  /**
   * Map database row to EmbeddingConsistencyDetail
   * @param row Database row
   * @returns EmbeddingConsistencyDetail
   */
  private mapConsistencyDetailRow(row: any): EmbeddingConsistencyDetail {
    return {
      id: row.id,
      consistencyCheckId: row.consistency_check_id,
      sampleId: row.sample_id,
      referenceEmbedding: row.reference_embedding ? JSON.parse(row.reference_embedding) : [],
      testEmbedding: row.test_embedding ? JSON.parse(row.test_embedding) : [],
      similarity: row.similarity,
      status: row.status,
      errorMessage: row.error_message,
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
    };
  }

  /**
   * Map database row to EmbeddingSample
   * @param row Database row
   * @returns EmbeddingSample
   */
  private mapEmbeddingSampleRow(row: any): EmbeddingSample {
    return {
      id: row.id,
      text: row.text,
      metadata: row.metadata ? JSON.parse(row.metadata) : {},
      createdAt: new Date(row.created_at),
    };
  }
}