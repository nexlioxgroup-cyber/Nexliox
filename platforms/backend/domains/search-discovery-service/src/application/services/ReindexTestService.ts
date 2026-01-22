import { ReindexService } from '@application/services/ReindexService';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export class ReindexTestService {
  private reindexService: ReindexService;

  constructor(pool: Pool) {
    this.reindexService = new ReindexService(pool);
  }

  /**
   * Create and run a test reindex operation
   * @param contentType Content type to reindex
   * @param createdBy User who initiated the test
   * @param totalItems Number of items to simulate
   * @returns Test results
   */
  async runReindexTest(contentType: string, createdBy: string, totalItems: number = 1000): Promise<{
    operationId: string;
    success: boolean;
    duration: number;
    processedItems: number;
    failedItems: number;
    message: string;
  }> {
    const startTime = Date.now();
    
    try {
      // Create reindex operation
      const operation = await this.reindexService.createReindexOperation(contentType, createdBy);
      
      // Start the operation
      await this.reindexService.startReindexOperation(operation.id);
      
      // Wait for completion (with timeout)
      const result = await this.waitForOperationCompletion(operation.id, 30000); // 30 second timeout
      
      const endTime = Date.now();
      
      return {
        operationId: operation.id,
        success: result.status === 'completed',
        duration: endTime - startTime,
        processedItems: result.processedItems,
        failedItems: result.failedItems,
        message: result.status === 'completed' 
          ? `Successfully reindexed ${result.processedItems} items` 
          : `Reindex failed with status: ${result.status}`
      };
    } catch (error) {
      const endTime = Date.now();
      
      return {
        operationId: '',
        success: false,
        duration: endTime - startTime,
        processedItems: 0,
        failedItems: 0,
        message: `Reindex test failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Create and run a test rollback operation
   * @param reindexOperationId Original reindex operation ID
   * @param createdBy User who initiated the test
   * @returns Test results
   */
  async runRollbackTest(reindexOperationId: string, createdBy: string): Promise<{
    operationId: string;
    success: boolean;
    duration: number;
    processedItems: number;
    failedItems: number;
    message: string;
  }> {
    const startTime = Date.now();
    
    try {
      // Create rollback operation
      const rollbackOperation = await this.reindexService.createRollbackOperation(reindexOperationId, createdBy);
      
      // Start the rollback
      await this.reindexService.startRollbackOperation(rollbackOperation.id);
      
      // Wait for completion (with timeout)
      const result = await this.waitForRollbackCompletion(rollbackOperation.id, 30000); // 30 second timeout
      
      const endTime = Date.now();
      
      return {
        operationId: rollbackOperation.id,
        success: result.status === 'completed',
        duration: endTime - startTime,
        processedItems: result.processedItems,
        failedItems: result.failedItems,
        message: result.status === 'completed' 
          ? `Successfully rolled back ${result.processedItems} items` 
          : `Rollback failed with status: ${result.status}`
      };
    } catch (error) {
      const endTime = Date.now();
      
      return {
        operationId: '',
        success: false,
        duration: endTime - startTime,
        processedItems: 0,
        failedItems: 0,
        message: `Rollback test failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Wait for a reindex operation to complete
   * @param operationId Operation ID
   * @param timeout Timeout in milliseconds
   * @returns Final operation state
   */
  private async waitForOperationCompletion(operationId: string, timeout: number): Promise<any> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      const operation = await this.reindexService.getReindexOperation(operationId);
      
      if (!operation) {
        throw new Error(`Operation ${operationId} not found`);
      }
      
      if (operation.status === 'completed' || operation.status === 'failed') {
        return operation;
      }
      
      // Wait 1 second before checking again
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    throw new Error(`Operation ${operationId} timed out`);
  }

  /**
   * Wait for a rollback operation to complete
   * @param operationId Operation ID
   * @param timeout Timeout in milliseconds
   * @returns Final operation state
   */
  private async waitForRollbackCompletion(operationId: string, timeout: number): Promise<any> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      const operation = await this.reindexService.getRollbackOperation(operationId);
      
      if (!operation) {
        throw new Error(`Rollback operation ${operationId} not found`);
      }
      
      if (operation.status === 'completed' || operation.status === 'failed') {
        return operation;
      }
      
      // Wait 1 second before checking again
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    throw new Error(`Rollback operation ${operationId} timed out`);
  }

  /**
   * Generate test data for reindexing
   * @param contentType Content type
   * @param count Number of items to generate
   * @returns Array of test items
   */
  generateTestData(contentType: string, count: number): any[] {
    const items = [];
    
    for (let i = 0; i < count; i++) {
      items.push({
        id: uuidv4(),
        contentType,
        title: `Test ${contentType} ${i + 1}`,
        description: `This is a test ${contentType} item number ${i + 1}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    
    return items;
  }
}