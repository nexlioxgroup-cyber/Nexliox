import { EmbeddingConsistencyService } from '@application/services/EmbeddingConsistencyService';
import { Pool } from 'pg';
import { AlertingService } from '@infrastructure/alerting/AlertingService';

export class EmbeddingConsistencyMonitor {
  private embeddingConsistencyService: EmbeddingConsistencyService;
  private alertingService: AlertingService;

  constructor(pool: Pool) {
    this.embeddingConsistencyService = new EmbeddingConsistencyService(pool);
    this.alertingService = new AlertingService();
  }

  /**
   * Monitor embedding consistency for a model update
   * @param modelName Model name
   * @param modelVersion Model version
   * @param referenceModelName Reference model name (optional)
   * @param referenceModelVersion Reference model version (optional)
   * @param threshold Consistency threshold
   * @returns Monitoring results
   */
  async monitorModelUpdate(
    modelName: string,
    modelVersion: string,
    referenceModelName?: string,
    referenceModelVersion?: string,
    threshold: number = 0.95
  ): Promise<{
    checkId: string;
    success: boolean;
    consistencyScore: number;
    message: string;
  }> {
    try {
      // Create consistency check
      const check = await this.embeddingConsistencyService.createConsistencyCheck(
        modelName,
        modelVersion,
        referenceModelName,
        referenceModelVersion,
        threshold,
        'monitoring-system'
      );
      
      // Start the check
      await this.embeddingConsistencyService.startConsistencyCheck(check.id);
      
      // Wait for completion (with timeout)
      const result = await this.waitForCheckCompletion(check.id, 60000); // 60 second timeout
      
      // Check if consistency score meets threshold
      const meetsThreshold = result.consistencyScore >= threshold;
      
      // Send alert if consistency is below threshold
      if (!meetsThreshold) {
        await this.alertingService.sendAlert({
          severity: 'critical',
          title: 'Embedding Consistency Alert',
          message: `Embedding consistency check failed for ${modelName} v${modelVersion}. Score: ${result.consistencyScore}, Threshold: ${threshold}`,
          timestamp: new Date(),
          metadata: {
            modelName,
            modelVersion,
            consistencyScore: result.consistencyScore,
            threshold,
            checkId: check.id
          }
        });
      }
      
      return {
        checkId: check.id,
        success: meetsThreshold,
        consistencyScore: result.consistencyScore,
        message: meetsThreshold 
          ? `Model update consistency check passed with score: ${result.consistencyScore}`
          : `Model update consistency check failed with score: ${result.consistencyScore}`
      };
    } catch (error) {
      // Send alert for monitoring failure
      await this.alertingService.sendAlert({
        severity: 'critical',
        title: 'Embedding Consistency Monitoring Error',
        message: `Embedding consistency monitoring failed for ${modelName} v${modelVersion}`,
        timestamp: new Date(),
        metadata: {
          modelName,
          modelVersion,
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      });
      
      return {
        checkId: '',
        success: false,
        consistencyScore: 0,
        message: `Model update consistency monitoring failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Run a comprehensive consistency check across multiple models
   * @param models Array of models to check
   * @param threshold Consistency threshold
   * @returns Array of check results
   */
  async runComprehensiveCheck(
    models: Array<{ name: string; version: string; referenceName?: string; referenceVersion?: string }>,
    threshold: number = 0.95
  ): Promise<Array<{
    modelName: string;
    modelVersion: string;
    checkId: string;
    success: boolean;
    consistencyScore: number;
    message: string;
  }>> {
    const results = [];
    
    for (const model of models) {
      try {
        const result = await this.monitorModelUpdate(
          model.name,
          model.version,
          model.referenceName,
          model.referenceVersion,
          threshold
        );
        
        results.push({
          modelName: model.name,
          modelVersion: model.version,
          checkId: result.checkId,
          success: result.success,
          consistencyScore: result.consistencyScore,
          message: result.message
        });
      } catch (error) {
        results.push({
          modelName: model.name,
          modelVersion: model.version,
          checkId: '',
          success: false,
          consistencyScore: 0,
          message: `Failed to check model: ${error instanceof Error ? error.message : 'Unknown error'}`
        });
      }
    }
    
    return results;
  }

  /**
   * Wait for a consistency check to complete
   * @param checkId Check ID
   * @param timeout Timeout in milliseconds
   * @returns Final check state
   */
  private async waitForCheckCompletion(checkId: string, timeout: number): Promise<{
    consistencyScore: number;
    status: string;
  }> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
      const check = await this.embeddingConsistencyService.getConsistencyCheck(checkId);
      
      if (!check) {
        throw new Error(`Consistency check ${checkId} not found`);
      }
      
      if (check.status === 'completed' || check.status === 'failed') {
        return {
          consistencyScore: check.consistencyScore,
          status: check.status
        };
      }
      
      // Wait 2 seconds before checking again
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    throw new Error(`Consistency check ${checkId} timed out`);
  }

  /**
   * Get consistency history for a model
   * @param modelName Model name
   * @param limit Number of recent checks to return
   * @returns Array of recent consistency checks
   */
  async getModelConsistencyHistory(modelName: string, limit: number = 10): Promise<any[]> {
    // In a real implementation, this would query the database for historical checks
    // For now, we'll return mock data
    return [
      {
        id: 'mock-check-1',
        modelName,
        modelVersion: '1.0.0',
        consistencyScore: 0.96,
        timestamp: new Date(Date.now() - 86400000), // 1 day ago
        status: 'completed'
      },
      {
        id: 'mock-check-2',
        modelName,
        modelVersion: '1.0.1',
        consistencyScore: 0.94,
        timestamp: new Date(Date.now() - 172800000), // 2 days ago
        status: 'completed'
      }
    ];
  }
}