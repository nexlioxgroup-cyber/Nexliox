import { Client } from '@elastic/elasticsearch';
import { getConfig } from '@bootstrap/config';

export interface TrendingPrediction {
  topic: string;
  type: string;
  predictedScore: number;
  confidence: number;
  timeframe: '1h' | '3h' | '6h' | '12h' | '24h' | '7d';
  factors: {
    historicalTrend: number;
    velocity: number;
    acceleration: number;
    seasonality: number;
    recentActivity: number;
  };
}

export interface HistoricalTrendingData {
  topic: string;
  type: string;
  timestamp: Date;
  score: number;
  engagement: number;
  velocity: number;
  acceleration: number;
}

export class TrendingPredictionService {
  private elasticsearch: Client;

  constructor() {
    const config = getConfig();
    this.elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
  }

  /**
   * Predict trending topics using machine learning models
   * @param timeframe Timeframe for prediction
   * @param limit Number of topics to predict
   * @param region Optional region filter
   * @returns Array of predicted trending topics
   */
  async predictTrendingTopics(
    timeframe: '1h' | '3h' | '6h' | '12h' | '24h' | '7d',
    limit: number = 50,
    region?: string
  ): Promise<TrendingPrediction[]> {
    try {
      // Get historical trending data
      const historicalData = await this.getHistoricalTrendingData(timeframe, region);
      
      // Apply machine learning model to predict future trends
      const predictions = this.applyMLModel(historicalData, timeframe);
      
      // Sort by predicted score and limit results
      return predictions
        .sort((a, b) => b.predictedScore - a.predictedScore)
        .slice(0, limit);
    } catch (error) {
      console.error('Failed to predict trending topics:', error);
      throw new Error(`Trending prediction failed: ${error}`);
    }
  }

  /**
   * Get historical trending data from Elasticsearch
   * @param timeframe Timeframe for historical data
   * @param region Optional region filter
   * @returns Array of historical trending data
   */
  private async getHistoricalTrendingData(
    timeframe: string,
    region?: string
  ): Promise<HistoricalTrendingData[]> {
    try {
      // Calculate time range based on timeframe
      const timeRange = this.calculateTimeRange(timeframe);
      
      // Build Elasticsearch query
      const esQuery: any = {
        size: 0,
        aggs: {
          trending_topics: {
            terms: {
              field: 'topic.keyword',
              size: 1000,
            },
            aggs: {
              historical_data: {
                date_histogram: {
                  field: 'timestamp',
                  calendar_interval: this.getHistogramInterval(timeframe),
                },
                aggs: {
                  avg_score: {
                    avg: {
                      field: 'score',
                    },
                  },
                  avg_engagement: {
                    avg: {
                      field: 'engagement',
                    },
                  },
                  avg_velocity: {
                    avg: {
                      field: 'velocity',
                    },
                  },
                  avg_acceleration: {
                    avg: {
                      field: 'acceleration',
                    },
                  },
                },
              },
            },
          },
        },
        query: {
          bool: {
            filter: [
              {
                range: {
                  timestamp: {
                    gte: timeRange.gte,
                    lte: timeRange.lte,
                  },
                },
              },
              ...(region ? [
                {
                  term: {
                    region: region,
                  },
                },
              ] : []),
            ],
          },
        },
      };

      // Execute search
      const response: any = await this.elasticsearch.search({
        index: 'trending_history',
        body: esQuery,
      });

      // Transform results
      const aggregations = response.aggregations?.trending_topics;
      const buckets = (aggregations && 'buckets' in aggregations) ? aggregations.buckets : [];
      
      const historicalData: HistoricalTrendingData[] = [];
      
      for (const bucket of buckets) {
        const topic = bucket.key;
        
        // Process historical data points
        const dataPoints = bucket.historical_data?.buckets || [];
        for (const dataPoint of dataPoints) {
          historicalData.push({
            topic,
            type: 'all', // Default type
            timestamp: new Date(dataPoint.key_as_string),
            score: dataPoint.avg_score?.value || 0,
            engagement: dataPoint.avg_engagement?.value || 0,
            velocity: dataPoint.avg_velocity?.value || 0,
            acceleration: dataPoint.avg_acceleration?.value || 0,
          });
        }
      }
      
      return historicalData;
    } catch (error) {
      console.error('Failed to get historical trending data:', error);
      throw new Error(`Historical data retrieval failed: ${error}`);
    }
  }

  /**
   * Apply machine learning model to predict trends
   * @param historicalData Historical trending data
   * @param timeframe Timeframe for prediction
   * @returns Array of trending predictions
   */
  private applyMLModel(
    historicalData: HistoricalTrendingData[],
    timeframe: string
  ): TrendingPrediction[] {
    // Group data by topic
    const topicData = new Map<string, HistoricalTrendingData[]>();
    
    for (const data of historicalData) {
      if (!topicData.has(data.topic)) {
        topicData.set(data.topic, []);
      }
      topicData.get(data.topic)?.push(data);
    }
    
    // Generate predictions for each topic
    const predictions: TrendingPrediction[] = [];
    
    for (const [topic, data] of topicData.entries()) {
      if (data.length < 3) {
        // Not enough data for reliable prediction
        continue;
      }
      
      // Sort data by timestamp
      data.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
      
      // Extract features
      const latest = data[data.length - 1];
      const previous = data[data.length - 2];
      const older = data[data.length - 3];
      
      // Calculate trend factors
      const historicalTrend = this.calculateHistoricalTrend(data);
      const velocity = latest.velocity;
      const acceleration = latest.acceleration;
      const seasonality = this.calculateSeasonality(data, timeframe);
      const recentActivity = this.calculateRecentActivity(data);
      
      // Apply weighted prediction model
      // These weights would be learned from training data in a real implementation
      const weights = {
        historicalTrend: 0.3,
        velocity: 0.25,
        acceleration: 0.2,
        seasonality: 0.15,
        recentActivity: 0.1,
      };
      
      // Calculate predicted score
      const predictedScore = 
        (historicalTrend * weights.historicalTrend) +
        (velocity * weights.velocity) +
        (acceleration * weights.acceleration) +
        (seasonality * weights.seasonality) +
        (recentActivity * weights.recentActivity);
      
      // Calculate confidence based on data quality and consistency
      const confidence = this.calculateConfidence(data);
      
      predictions.push({
        topic,
        type: latest.type,
        predictedScore: Math.max(0, predictedScore), // Ensure non-negative score
        confidence,
        timeframe: timeframe as any,
        factors: {
          historicalTrend,
          velocity,
          acceleration,
          seasonality,
          recentActivity,
        },
      });
    }
    
    return predictions;
  }

  /**
   * Calculate historical trend from data points
   * @param data Historical data points
   * @returns Historical trend factor
   */
  private calculateHistoricalTrend(data: HistoricalTrendingData[]): number {
    if (data.length < 2) return 0;
    
    // Simple linear regression slope
    const n = data.length;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumXX = 0;
    
    for (let i = 0; i < n; i++) {
      const x = i;
      const y = data[i].score;
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumXX += x * x;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    return slope;
  }

  /**
   * Calculate seasonality factor
   * @param data Historical data points
   * @param timeframe Timeframe for analysis
   * @returns Seasonality factor
   */
  private calculateSeasonality(data: HistoricalTrendingData[], timeframe: string): number {
    // In a real implementation, this would detect periodic patterns
    // For now, we'll return a simple heuristic based on data consistency
    if (data.length < 4) return 0;
    
    // Calculate variance in scores
    const scores = data.map(d => d.score);
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length;
    const stdDev = Math.sqrt(variance);
    
    // Normalize seasonality factor (0-1)
    return Math.min(1, stdDev / mean);
  }

  /**
   * Calculate recent activity factor
   * @param data Historical data points
   * @returns Recent activity factor
   */
  private calculateRecentActivity(data: HistoricalTrendingData[]): number {
    if (data.length < 2) return 0;
    
    // Compare most recent score with previous score
    const latest = data[data.length - 1];
    const previous = data[data.length - 2];
    
    // Calculate percentage change
    if (previous.score === 0) return 0;
    return (latest.score - previous.score) / previous.score;
  }

  /**
   * Calculate confidence level for prediction
   * @param data Historical data points
   * @returns Confidence level (0-1)
   */
  private calculateConfidence(data: HistoricalTrendingData[]): number {
    // Confidence based on data quantity and consistency
    const dataPoints = data.length;
    
    // More data points = higher confidence (up to 100 points)
    const dataQuantityFactor = Math.min(1, dataPoints / 100);
    
    // Calculate consistency (lower variance = higher confidence)
    const scores = data.map(d => d.score);
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length;
    const consistencyFactor = Math.max(0, 1 - (variance / (mean + 1)));
    
    // Combined confidence (weighted average)
    return (dataQuantityFactor * 0.6) + (consistencyFactor * 0.4);
  }

  /**
   * Calculate time range for historical data
   * @param timeframe Timeframe string
   * @returns Time range object
   */
  private calculateTimeRange(timeframe: string): { gte: string; lte: string } {
    const now = new Date();
    let past: Date;
    
    switch (timeframe) {
      case '1h':
        past = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case '3h':
        past = new Date(now.getTime() - 3 * 60 * 60 * 1000);
        break;
      case '6h':
        past = new Date(now.getTime() - 6 * 60 * 60 * 1000);
        break;
      case '12h':
        past = new Date(now.getTime() - 12 * 60 * 60 * 1000);
        break;
      case '24h':
        past = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        past = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      default:
        past = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }
    
    return {
      gte: past.toISOString(),
      lte: now.toISOString(),
    };
  }

  /**
   * Get histogram interval based on timeframe
   * @param timeframe Timeframe string
   * @returns Histogram interval
   */
  private getHistogramInterval(timeframe: string): string {
    switch (timeframe) {
      case '1h':
        return '5m'; // 5 minutes
      case '3h':
        return '15m'; // 15 minutes
      case '6h':
        return '30m'; // 30 minutes
      case '12h':
        return '1h'; // 1 hour
      case '24h':
        return '2h'; // 2 hours
      case '7d':
        return '6h'; // 6 hours
      default:
        return '1h';
    }
  }

  /**
   * Evaluate prediction accuracy
   * @param predictions Predicted trending topics
   * @param actual Actual trending topics
   * @returns Accuracy metrics
   */
  async evaluatePredictionAccuracy(
    predictions: TrendingPrediction[],
    actual: any[]
  ): Promise<{
    meanAbsoluteError: number;
    precision: number;
    recall: number;
    f1Score: number;
  }> {
    // In a real implementation, this would compare predictions with actual results
    // For now, we'll return placeholder values
    return {
      meanAbsoluteError: 0.1,
      precision: 0.85,
      recall: 0.8,
      f1Score: 0.82,
    };
  }
}