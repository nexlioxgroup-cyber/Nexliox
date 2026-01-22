import { Pool } from 'pg';
import { ReindexOperation, ReindexItem, RollbackOperation } from '@domain/models/ReindexOperation';

export class ReindexOperationRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Create a new reindex operation
   * @param operation Reindex operation to create
   * @returns Created reindex operation
   */
  async createReindexOperation(operation: Omit<ReindexOperation, 'id' | 'createdAt' | 'updatedAt'>): Promise<ReindexOperation> {
    const query = `
      INSERT INTO reindex_operations (
        content_type, status, start_time, progress, total_items, 
        processed_items, failed_items, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const values = [
      operation.contentType,
      operation.status,
      operation.startTime,
      operation.progress,
      operation.totalItems,
      operation.processedItems,
      operation.failedItems,
      operation.createdBy,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapReindexOperationRow(result.rows[0]);
  }

  /**
   * Get a reindex operation by ID
   * @param id Reindex operation ID
   * @returns Reindex operation or null if not found
   */
  async getReindexOperation(id: string): Promise<ReindexOperation | null> {
    const query = 'SELECT * FROM reindex_operations WHERE id = $1';
    const values = [id];
    
    const result = await this.pool.query(query, values);
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapReindexOperationRow(result.rows[0]);
  }

  /**
   * Update a reindex operation
   * @param operation Reindex operation to update
   * @returns Updated reindex operation
   */
  async updateReindexOperation(operation: ReindexOperation): Promise<ReindexOperation> {
    const query = `
      UPDATE reindex_operations SET
        content_type = $1, status = $2, start_time = $3, end_time = $4,
        progress = $5, total_items = $6, processed_items = $7, failed_items = $8,
        created_by = $9, updated_at = $10, rollback_operation_id = $11
      WHERE id = $12
      RETURNING *
    `;
    
    const values = [
      operation.contentType,
      operation.status,
      operation.startTime,
      operation.endTime,
      operation.progress,
      operation.totalItems,
      operation.processedItems,
      operation.failedItems,
      operation.createdBy,
      operation.updatedAt,
      operation.rollbackOperationId,
      operation.id,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapReindexOperationRow(result.rows[0]);
  }

  /**
   * Create a reindex item
   * @param item Reindex item to create
   * @returns Created reindex item
   */
  async createReindexItem(item: Omit<ReindexItem, 'id'>): Promise<ReindexItem> {
    const query = `
      INSERT INTO reindex_items (
        reindex_operation_id, content_id, status, error_message, retries
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const values = [
      item.reindexOperationId,
      item.contentId,
      item.status,
      item.errorMessage,
      item.retries,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapReindexItemRow(result.rows[0]);
  }

  /**
   * Get reindex items for an operation
   * @param reindexOperationId Reindex operation ID
   * @param status Optional status filter
   * @returns Array of reindex items
   */
  async getReindexItems(reindexOperationId: string, status?: ReindexItem['status']): Promise<ReindexItem[]> {
    let query = 'SELECT * FROM reindex_items WHERE reindex_operation_id = $1';
    const values = [reindexOperationId];
    
    if (status) {
      query += ' AND status = $2';
      values.push(status);
    }
    
    query += ' ORDER BY id';
    
    const result = await this.pool.query(query, values);
    return result.rows.map(row => this.mapReindexItemRow(row));
  }

  /**
   * Update a reindex item
   * @param item Reindex item to update
   * @returns Updated reindex item
   */
  async updateReindexItem(item: ReindexItem): Promise<ReindexItem> {
    const query = `
      UPDATE reindex_items SET
        reindex_operation_id = $1, content_id = $2, status = $3,
        error_message = $4, processed_at = $5, retries = $6
      WHERE id = $7
      RETURNING *
    `;
    
    const values = [
      item.reindexOperationId,
      item.contentId,
      item.status,
      item.errorMessage,
      item.processedAt,
      item.retries,
      item.id,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapReindexItemRow(result.rows[0]);
  }

  /**
   * Create a rollback operation
   * @param operation Rollback operation to create
   * @returns Created rollback operation
   */
  async createRollbackOperation(operation: Omit<RollbackOperation, 'id' | 'createdAt' | 'updatedAt'>): Promise<RollbackOperation> {
    const query = `
      INSERT INTO rollback_operations (
        original_reindex_operation_id, status, start_time, progress, total_items, 
        processed_items, failed_items, created_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const values = [
      operation.originalReindexOperationId,
      operation.status,
      operation.startTime,
      operation.progress,
      operation.totalItems,
      operation.processedItems,
      operation.failedItems,
      operation.createdBy,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapRollbackOperationRow(result.rows[0]);
  }

  /**
   * Get a rollback operation by ID
   * @param id Rollback operation ID
   * @returns Rollback operation or null if not found
   */
  async getRollbackOperation(id: string): Promise<RollbackOperation | null> {
    const query = 'SELECT * FROM rollback_operations WHERE id = $1';
    const values = [id];
    
    const result = await this.pool.query(query, values);
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRollbackOperationRow(result.rows[0]);
  }

  /**
   * Update a rollback operation
   * @param operation Rollback operation to update
   * @returns Updated rollback operation
   */
  async updateRollbackOperation(operation: RollbackOperation): Promise<RollbackOperation> {
    const query = `
      UPDATE rollback_operations SET
        original_reindex_operation_id = $1, status = $2, start_time = $3, end_time = $4,
        progress = $5, total_items = $6, processed_items = $7, failed_items = $8,
        created_by = $9, updated_at = $10
      WHERE id = $11
      RETURNING *
    `;
    
    const values = [
      operation.originalReindexOperationId,
      operation.status,
      operation.startTime,
      operation.endTime,
      operation.progress,
      operation.totalItems,
      operation.processedItems,
      operation.failedItems,
      operation.createdBy,
      operation.updatedAt,
      operation.id,
    ];
    
    const result = await this.pool.query(query, values);
    return this.mapRollbackOperationRow(result.rows[0]);
  }

  /**
   * Map database row to ReindexOperation
   * @param row Database row
   * @returns ReindexOperation
   */
  private mapReindexOperationRow(row: any): ReindexOperation {
    return {
      id: row.id,
      contentType: row.content_type,
      status: row.status,
      startTime: new Date(row.start_time),
      endTime: row.end_time ? new Date(row.end_time) : undefined,
      progress: row.progress,
      totalItems: row.total_items,
      processedItems: row.processed_items,
      failedItems: row.failed_items,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
      rollbackOperationId: row.rollback_operation_id,
    };
  }

  /**
   * Map database row to ReindexItem
   * @param row Database row
   * @returns ReindexItem
   */
  private mapReindexItemRow(row: any): ReindexItem {
    return {
      id: row.id,
      reindexOperationId: row.reindex_operation_id,
      contentId: row.content_id,
      status: row.status,
      errorMessage: row.error_message,
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      retries: row.retries,
    };
  }

  /**
   * Map database row to RollbackOperation
   * @param row Database row
   * @returns RollbackOperation
   */
  private mapRollbackOperationRow(row: any): RollbackOperation {
    return {
      id: row.id,
      originalReindexOperationId: row.original_reindex_operation_id,
      status: row.status,
      startTime: new Date(row.start_time),
      endTime: row.end_time ? new Date(row.end_time) : undefined,
      progress: row.progress,
      totalItems: row.total_items,
      processedItems: row.processed_items,
      failedItems: row.failed_items,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}