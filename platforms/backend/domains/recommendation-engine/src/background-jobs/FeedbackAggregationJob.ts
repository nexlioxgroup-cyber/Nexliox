import { ClickHouseAnalyticsClient } from '../infrastructure/analytics/ClickHouseClient';
import { KafkaEventBus } from '../infrastructure/eventbus/KafkaClient';

export class FeedbackAggregationJob {
  constructor(
    private readonly clickhouse: ClickHouseAnalyticsClient,
    private readonly kafka: KafkaEventBus
  ) {}

  async run(): Promise<void> {
    console.log('Running feedback aggregation job...');
    
    try {
      // 1. Aggregate recommendation feedback
      const feedbackMetrics = await this.aggregateFeedback();
      
      // 2. Compute model performance metrics
      const performanceMetrics = await this.computePerformanceMetrics(feedbackMetrics);
      
      // 3. Detect model drift
      const driftDetected = await this.detectModelDrift(performanceMetrics);
      
      // 4. Generate alerts for performance issues
      if (driftDetected) {
        await this.generateDriftAlert();
      }
      
      console.log('Feedback aggregation job completed');
    } catch (error) {
      console.error('Feedback aggregation job failed:', error);
      throw error;
    }
  }

  private async aggregateFeedback(): Promise<any> {
    // Aggregate feedback from ClickHouse
    try {
      // Get feedback data for the last 24 hours
      const feedbackData = await this.clickhouse.query(`
        SELECT 
          recommendation_id,
          candidate_id,
          feedback,
          timestamp,
          count(*) as feedback_count
        FROM recommend_metrics 
        WHERE metric_type = 'feedback' 
          AND timestamp > now() - INTERVAL 1 DAY
        GROUP BY recommendation_id, candidate_id, feedback, timestamp
        ORDER BY timestamp DESC
      `);
      
      // Process feedback data into metrics
      const metrics: Record<string, any> = {
        totalFeedback: 0,
        feedbackByType: {} as Record<string, number>,
        feedbackByCandidate: {} as Record<string, number>,
        feedbackTrend: [] as any[]
      };
      
      for (const row of feedbackData) {
        metrics.totalFeedback += row.feedback_count;
        
        // Count feedback by type
        if (!metrics.feedbackByType[row.feedback]) {
          metrics.feedbackByType[row.feedback] = 0;
        }
        metrics.feedbackByType[row.feedback] += row.feedback_count;
        
        // Count feedback by candidate
        if (!metrics.feedbackByCandidate[row.candidate_id]) {
          metrics.feedbackByCandidate[row.candidate_id] = 0;
        }
        metrics.feedbackByCandidate[row.candidate_id] += row.feedback_count;
      }
      
      console.log(`Aggregated ${metrics.totalFeedback} feedback records`);
      return metrics;
    } catch (error) {
      console.error('Failed to aggregate feedback:', error);
      return {
        totalFeedback: 0,
        feedbackByType: {},
        feedbackByCandidate: {},
        feedbackTrend: []
      };
    }
  }

  private async computePerformanceMetrics(feedbackMetrics: any): Promise<any> {
    // Compute model performance metrics
    const metrics: Record<string, any> = {};
    
    // Calculate CTR (Click-Through Rate)
    const totalInteractions = feedbackMetrics.totalFeedback;
    const clicks = feedbackMetrics.feedbackByType['click'] || 0;
    metrics.ctr = totalInteractions > 0 ? clicks / totalInteractions : 0;
    
    // Calculate engagement rate
    const positiveFeedback = (feedbackMetrics.feedbackByType['like'] || 0) + 
                            (feedbackMetrics.feedbackByType['click'] || 0);
    metrics.engagementRate = totalInteractions > 0 ? positiveFeedback / totalInteractions : 0;
    
    // Calculate diversity score (based on distribution of feedback across candidates)
    const candidateCounts = Object.values(feedbackMetrics.feedbackByCandidate);
    if (candidateCounts.length > 0) {
      const typedCandidateCounts = candidateCounts as number[];
      const mean = typedCandidateCounts.reduce((sum, count) => sum + count, 0) / typedCandidateCounts.length;
      const variance = typedCandidateCounts.reduce((sum, count) => sum + Math.pow(count - mean, 2), 0) / typedCandidateCounts.length;
      metrics.diversityScore = 1 / (1 + Math.sqrt(variance)); // Lower variance = higher diversity
    } else {
      metrics.diversityScore = 0;
    }
    
    console.log(`Computed performance metrics: CTR=${metrics.ctr.toFixed(4)}, Engagement=${metrics.engagementRate.toFixed(4)}, Diversity=${metrics.diversityScore.toFixed(4)}`);
    return metrics;
  }

  private async detectModelDrift(performanceMetrics: any): Promise<boolean> {
    // Detect model drift based on performance metrics
    try {
      // Get historical performance metrics for comparison
      const historicalMetrics = await this.getHistoricalMetrics();
      
      // Compare current metrics with historical averages
      const driftThreshold = 0.1; // 10% threshold for drift detection
      let driftDetected = false;
      
      if (historicalMetrics.ctr_avg !== undefined) {
        const ctrChange = Math.abs(performanceMetrics.ctr - historicalMetrics.ctr_avg) / historicalMetrics.ctr_avg;
        if (ctrChange > driftThreshold) {
          console.warn(`CTR drift detected: ${ctrChange.toFixed(4)} > ${driftThreshold}`);
          driftDetected = true;
        }
      }
      
      if (historicalMetrics.engagement_rate_avg !== undefined) {
        const engagementChange = Math.abs(performanceMetrics.engagementRate - historicalMetrics.engagement_rate_avg) / historicalMetrics.engagement_rate_avg;
        if (engagementChange > driftThreshold) {
          console.warn(`Engagement rate drift detected: ${engagementChange.toFixed(4)} > ${driftThreshold}`);
          driftDetected = true;
        }
      }
      
      if (historicalMetrics.diversity_score_avg !== undefined) {
        const diversityChange = Math.abs(performanceMetrics.diversityScore - historicalMetrics.diversity_score_avg) / historicalMetrics.diversity_score_avg;
        if (diversityChange > driftThreshold) {
          console.warn(`Diversity score drift detected: ${diversityChange.toFixed(4)} > ${driftThreshold}`);
          driftDetected = true;
        }
      }
      
      if (driftDetected) {
        console.log('Model drift detected based on performance metrics');
      } else {
        console.log('No significant model drift detected');
      }
      
      return driftDetected;
    } catch (error) {
      console.error('Failed to detect model drift:', error);
      return false;
    }
  }

  private async getHistoricalMetrics(): Promise<any> {
    // Get historical performance metrics from ClickHouse
    try {
      const result = await this.clickhouse.query(`
        SELECT 
          avg(ctr) as ctr_avg,
          avg(engagement_rate) as engagement_rate_avg,
          avg(diversity_score) as diversity_score_avg
        FROM model_performance_metrics 
        WHERE timestamp > now() - INTERVAL 7 DAY
      `);
      
      return result.length > 0 ? result[0] : {};
    } catch (error) {
      console.error('Failed to get historical metrics:', error);
      return {};
    }
  }

  private async generateDriftAlert(): Promise<void> {
    // Generate alert for model drift
    try {
      await this.kafka.sendAlertEvent({
        eventType: 'model_drift_detected',
        message: 'Model drift detected in recommendation engine',
        severity: 'warning',
        timestamp: new Date().toISOString()
      });
      
      console.log('Generated drift alert');
    } catch (error) {
      console.error('Failed to generate drift alert:', error);
    }
  }
}