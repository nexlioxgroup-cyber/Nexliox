import { VectorDbClient, VectorSearchRequest, VectorSearchResult } from '@infrastructure/vectordb/VectorDbClient';
import { AlertingService } from '@infrastructure/alerting/AlertingService';
import { semanticDrift } from '@infrastructure/observability/metrics';

export class SemanticDriftMonitor {
  private vectorDbClient: VectorDbClient;
  private alertingService: AlertingService;
  private driftThreshold: number;
  private checkInterval: number;
  private isMonitoring: boolean;
  private monitoringTimer?: NodeJS.Timeout;

  constructor(
    vectorDbClient: VectorDbClient,
    alertingService: AlertingService,
    driftThreshold: number = 0.1,
    checkInterval: number = 3600000 // 1 hour in milliseconds
  ) {
    this.vectorDbClient = vectorDbClient;
    this.alertingService = alertingService;
    this.driftThreshold = driftThreshold;
    this.checkInterval = checkInterval;
    this.isMonitoring = false;
  }

  /**
   * Start monitoring for semantic drift
   */
  async startMonitoring(): Promise<void> {
    if (this.isMonitoring) {
      console.log('Semantic drift monitoring is already running');
      return;
    }

    console.log('Starting semantic drift monitoring');
    this.isMonitoring = true;
    
    // Run initial check
    await this.checkForSemanticDrift();
    
    // Schedule periodic checks
    this.monitoringTimer = setInterval(() => {
      this.checkForSemanticDrift().catch(error => {
        console.error('Error during semantic drift check:', error);
      });
    }, this.checkInterval);
  }

  /**
   * Stop monitoring for semantic drift
   */
  async stopMonitoring(): Promise<void> {
    if (!this.isMonitoring) {
      console.log('Semantic drift monitoring is not running');
      return;
    }

    console.log('Stopping semantic drift monitoring');
    this.isMonitoring = false;
    
    if (this.monitoringTimer) {
      clearInterval(this.monitoringTimer);
      this.monitoringTimer = undefined;
    }
  }

  /**
   * Check for semantic drift by comparing recent embeddings with baseline
   */
  private async checkForSemanticDrift(): Promise<void> {
    try {
      console.log('Checking for semantic drift...');
      
      // In a real implementation, this would:
      // 1. Get a sample of recent embeddings
      // 2. Compare them with a baseline/reference set
      // 3. Calculate drift metrics
      // 4. Alert if drift exceeds threshold
      
      // For this implementation, we'll simulate the process
      const driftMetrics = this.calculateDetailedDriftMetrics();
      
      // Record the drift metric
      semanticDrift.record(driftMetrics.overallScore, {
        model_version: 'current',
        content_type: driftMetrics.contentType,
        region: driftMetrics.region
      });
      
      // Check if drift exceeds threshold
      if (driftMetrics.overallScore > this.driftThreshold) {
        console.warn(`Semantic drift detected: ${driftMetrics.overallScore} (threshold: ${this.driftThreshold})`);
        
        // Send detailed alert
        await this.alertingService.sendSemanticDriftAlert(
          driftMetrics.overallScore,
          this.driftThreshold,
          'current'
        );
        
        // Send additional detailed alert with more metrics
        await this.sendDetailedDriftAlert(driftMetrics);
      } else {
        console.log(`Semantic drift within acceptable range: ${driftMetrics.overallScore} (threshold: ${this.driftThreshold})`);
      }
      
      // Send periodic status update even when no drift is detected
      await this.sendPeriodicStatusUpdate(driftMetrics);
    } catch (error) {
      console.error('Error checking for semantic drift:', error);
      
      // Send alert for monitoring failure
      await this.alertingService.sendAlert({
        severity: 'critical',
        title: 'Semantic Drift Monitoring Failure',
        message: 'Failed to check for semantic drift',
        timestamp: new Date(),
        metadata: {
          error: (error as Error).message,
        }
      });
    }
  }

  /**
   * Calculate detailed drift metrics for demonstration purposes
   * In a real implementation, this would use actual embedding comparisons
   */
  private calculateDetailedDriftMetrics(): {
    overallScore: number;
    cosineSimilarity: number;
    euclideanDistance: number;
    jensenShannonDivergence: number;
    contentType: string;
    region: string;
    sampleSize: number;
    timestamp: Date;
  } {
    // Simulate detailed drift metrics
    // In a real implementation, this would calculate actual drift metrics
    const cosineSimilarity = Math.random() * 0.5;
    const euclideanDistance = Math.random() * 0.3;
    const jensenShannonDivergence = Math.random() * 0.2;
    
    // Overall score as weighted average
    const overallScore = (cosineSimilarity * 0.5) + (euclideanDistance * 0.3) + (jensenShannonDivergence * 0.2);
    
    // Random content type and region for simulation
    const contentTypes = ['posts', 'videos', 'products', 'communities'];
    const regions = ['us-east', 'us-west', 'eu-central', 'ap-south'];
    
    return {
      overallScore,
      cosineSimilarity,
      euclideanDistance,
      jensenShannonDivergence,
      contentType: contentTypes[Math.floor(Math.random() * contentTypes.length)],
      region: regions[Math.floor(Math.random() * regions.length)],
      sampleSize: Math.floor(Math.random() * 1000) + 100,
      timestamp: new Date()
    };
  }

  /**
   * Calculate actual semantic drift between two sets of embeddings
   * @param baselineVectors Baseline/reference vectors
   * @param currentVectors Current vectors to compare
   * @returns Drift score (0-1, where 0 is no drift and 1 is maximum drift)
   */
  async calculateSemanticDrift(
    baselineVectors: number[][],
    currentVectors: number[][]
  ): Promise<number> {
    try {
      // Calculate actual drift metrics
      const driftMetrics = await this.calculateActualDriftMetrics(baselineVectors, currentVectors);
      return driftMetrics.overallScore;
    } catch (error) {
      console.error('Error calculating semantic drift:', error);
      throw error;
    }
  }

  /**
   * Set the drift threshold
   * @param threshold New drift threshold
   */
  setDriftThreshold(threshold: number): void {
    this.driftThreshold = threshold;
  }

  /**
   * Set the check interval
   * @param interval New check interval in milliseconds
   */
  setCheckInterval(interval: number): void {
    this.checkInterval = interval;
    
    // Restart monitoring with new interval if it's running
    if (this.isMonitoring) {
      this.stopMonitoring().then(() => {
        this.startMonitoring().catch(error => {
          console.error('Error restarting semantic drift monitoring:', error);
        });
      }).catch(error => {
        console.error('Error stopping semantic drift monitoring:', error);
      });
    }
  }

  /**
   * Check if monitoring is currently running
   */
  isMonitoringRunning(): boolean {
    return this.isMonitoring;
  }

  /**
   * Send detailed drift alert with comprehensive metrics
   * @param driftMetrics Detailed drift metrics
   */
  private async sendDetailedDriftAlert(driftMetrics: {
    overallScore: number;
    cosineSimilarity: number;
    euclideanDistance: number;
    jensenShannonDivergence: number;
    contentType: string;
    region: string;
    sampleSize: number;
    timestamp: Date;
  }): Promise<void> {
    try {
      const severity = driftMetrics.overallScore > this.driftThreshold * 2 ? 'critical' : 
                      driftMetrics.overallScore > this.driftThreshold * 1.5 ? 'warning' : 'info';
      
      await this.alertingService.sendAlert({
        severity,
        title: 'Detailed Semantic Drift Analysis',
        message: `Semantic drift detected with detailed metrics for ${driftMetrics.contentType} in ${driftMetrics.region}`,
        timestamp: driftMetrics.timestamp,
        metadata: {
          overallScore: driftMetrics.overallScore,
          cosineSimilarity: driftMetrics.cosineSimilarity,
          euclideanDistance: driftMetrics.euclideanDistance,
          jensenShannonDivergence: driftMetrics.jensenShannonDivergence,
          contentType: driftMetrics.contentType,
          region: driftMetrics.region,
          sampleSize: driftMetrics.sampleSize,
          threshold: this.driftThreshold,
          driftRatio: driftMetrics.overallScore / this.driftThreshold
        }
      });
    } catch (error) {
      console.error('Failed to send detailed drift alert:', error);
    }
  }

  /**
   * Send periodic status update
   * @param driftMetrics Drift metrics
   */
  private async sendPeriodicStatusUpdate(driftMetrics: {
    overallScore: number;
    cosineSimilarity: number;
    euclideanDistance: number;
    jensenShannonDivergence: number;
    contentType: string;
    region: string;
    sampleSize: number;
    timestamp: Date;
  }): Promise<void> {
    try {
      // Send periodic update every 6 hours (controlled by check interval)
      const hoursSinceEpoch = Math.floor(driftMetrics.timestamp.getTime() / (1000 * 60 * 60));
      if (hoursSinceEpoch % 6 === 0) { // Every 6 hours
        await this.alertingService.sendAlert({
          severity: 'info',
          title: 'Semantic Drift Monitoring Status',
          message: `Periodic semantic drift monitoring status update`,
          timestamp: driftMetrics.timestamp,
          metadata: {
            overallScore: driftMetrics.overallScore,
            contentType: driftMetrics.contentType,
            region: driftMetrics.region,
            sampleSize: driftMetrics.sampleSize,
            threshold: this.driftThreshold,
            driftRatio: driftMetrics.overallScore / this.driftThreshold
          }
        });
      }
    } catch (error) {
      console.error('Failed to send periodic status update:', error);
    }
  }

  /**
   * Calculate semantic drift using actual embedding comparisons
   * @param baselineVectors Baseline/reference vectors
   * @param currentVectors Current vectors to compare
   * @returns Detailed drift metrics
   */
  async calculateActualDriftMetrics(
    baselineVectors: number[][],
    currentVectors: number[][]
  ): Promise<{
    overallScore: number;
    cosineSimilarity: number;
    euclideanDistance: number;
    jensenShannonDivergence: number;
  }> {
    try {
      if (baselineVectors.length === 0 || currentVectors.length === 0) {
        return {
          overallScore: 0,
          cosineSimilarity: 0,
          euclideanDistance: 0,
          jensenShannonDivergence: 0
        };
      }

      // Calculate average vectors for comparison
      const avgBaseline = this.calculateAverageVector(baselineVectors);
      const avgCurrent = this.calculateAverageVector(currentVectors);

      // Calculate cosine similarity
      const cosineSimilarity = this.calculateCosineSimilarity(avgBaseline, avgCurrent);

      // Calculate Euclidean distance
      const euclideanDistance = this.calculateEuclideanDistance(avgBaseline, avgCurrent);

      // Calculate Jensen-Shannon divergence (simplified)
      const jensenShannonDivergence = this.calculateJensenShannonDivergence(avgBaseline, avgCurrent);

      // Overall score as weighted average (normalized to 0-1 range)
      const overallScore = ((1 - cosineSimilarity) * 0.5) + 
                          (euclideanDistance * 0.3) + 
                          (jensenShannonDivergence * 0.2);

      return {
        overallScore,
        cosineSimilarity,
        euclideanDistance,
        jensenShannonDivergence
      };
    } catch (error) {
      console.error('Error calculating actual drift metrics:', error);
      return {
        overallScore: 0,
        cosineSimilarity: 0,
        euclideanDistance: 0,
        jensenShannonDivergence: 0
      };
    }
  }

  /**
   * Calculate average vector from a set of vectors
   * @param vectors Array of vectors
   * @returns Average vector
   */
  private calculateAverageVector(vectors: number[][]): number[] {
    if (vectors.length === 0) return [];
    
    const dimension = vectors[0].length;
    const average = new Array(dimension).fill(0);
    
    for (const vector of vectors) {
      for (let i = 0; i < dimension; i++) {
        average[i] += vector[i];
      }
    }
    
    for (let i = 0; i < dimension; i++) {
      average[i] /= vectors.length;
    }
    
    return average;
  }

  /**
   * Calculate cosine similarity between two vectors
   * @param vectorA First vector
   * @param vectorB Second vector
   * @returns Cosine similarity (0-1)
   */
  private calculateCosineSimilarity(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vectors must have the same length');
    }
    
    // Calculate dot product
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;
    
    for (let i = 0; i < vectorA.length; i++) {
      dotProduct += vectorA[i] * vectorB[i];
      magnitudeA += vectorA[i] * vectorA[i];
      magnitudeB += vectorB[i] * vectorB[i];
    }
    
    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);
    
    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0;
    }
    
    return dotProduct / (magnitudeA * magnitudeB);
  }

  /**
   * Calculate Euclidean distance between two vectors
   * @param vectorA First vector
   * @param vectorB Second vector
   * @returns Euclidean distance
   */
  private calculateEuclideanDistance(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vectors must have the same length');
    }
    
    let sum = 0;
    for (let i = 0; i < vectorA.length; i++) {
      const diff = vectorA[i] - vectorB[i];
      sum += diff * diff;
    }
    
    return Math.sqrt(sum);
  }

  /**
   * Calculate Jensen-Shannon divergence between two vectors (simplified)
   * @param vectorA First vector
   * @param vectorB Second vector
   * @returns Jensen-Shannon divergence (0-1)
   */
  private calculateJensenShannonDivergence(vectorA: number[], vectorB: number[]): number {
    if (vectorA.length !== vectorB.length) {
      throw new Error('Vectors must have the same length');
    }
    
    // Normalize vectors to probability distributions
    const normalizedA = this.normalizeToProbability(vectorA);
    const normalizedB = this.normalizeToProbability(vectorB);
    
    // Calculate midpoint distribution
    const midpoint = normalizedA.map((val, i) => (val + normalizedB[i]) / 2);
    
    // Calculate KL divergences
    const klA = this.calculateKLDivergence(normalizedA, midpoint);
    const klB = this.calculateKLDivergence(normalizedB, midpoint);
    
    // Jensen-Shannon divergence is the average of the two KL divergences
    return (klA + klB) / 2;
  }

  /**
   * Normalize vector to probability distribution
   * @param vector Input vector
   * @returns Normalized probability distribution
   */
  private normalizeToProbability(vector: number[]): number[] {
    const sum = vector.reduce((acc, val) => acc + Math.abs(val), 0);
    if (sum === 0) return vector.map(() => 1 / vector.length);
    return vector.map(val => Math.abs(val) / sum);
  }

  /**
   * Calculate Kullback-Leibler divergence between two probability distributions
   * @param p First distribution
   * @param q Second distribution
   * @returns KL divergence
   */
  private calculateKLDivergence(p: number[], q: number[]): number {
    let divergence = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i] > 0 && q[i] > 0) {
        divergence += p[i] * Math.log(p[i] / q[i]);
      }
    }
    return divergence;
  }
}