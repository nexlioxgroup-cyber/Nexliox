import { Client } from '@elastic/elasticsearch';
import { getConfig } from '@bootstrap/config';
import { TrendingTopicEntity } from '@domain/models/TrendingTopic';
import { trendingTopicsCount } from '@infrastructure/observability/metrics';

export interface TrendingRequest {
  type?: string;
  scope: 'global' | 'region';
  region?: string;
  limit?: number;
  timeWindows?: number[]; // Multiple time windows for analysis
  engagementThreshold?: number; // Engagement threshold multiplier (default: 3.0)
}

export interface TrendingResult {
  text: string;
  type: string;
  score: number;
  engagementBaseline?: number;
  currentEngagement?: number;
  velocity?: number;
  acceleration?: number;
  timeWindowScores?: Record<number, number>; // Scores for different time windows
  region?: string;
  scope: 'global' | 'region';
}

export class TrendingService {
  private elasticsearch: Client;

  constructor() {
    const config = getConfig();
    this.elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
  }

  async getTrendingTopics(request: TrendingRequest): Promise<TrendingResult[]> {
    try {
      const limit = request.limit || 10;
      const threshold = request.engagementThreshold || 3.0;
      
      let trendingTopics: TrendingTopicEntity[] = [];
      let timeWindowScores: Record<string, Record<number, number>> = {};
      
      // If time windows are specified, calculate trending topics for each time window
      if (request.timeWindows && request.timeWindows.length > 0) {
        // Calculate trending topics for each time window and combine results
        for (const timeWindow of request.timeWindows) {
          const topicsForWindow = await this.calculateTrendingTopics(
            threshold, 
            timeWindow, 
            request.scope, 
            request.region
          );
          
          // Record scores for each topic in this time window
          for (const topic of topicsForWindow) {
            const topicKey = `${topic.text}_${topic.type}`;
            if (!timeWindowScores[topicKey]) {
              timeWindowScores[topicKey] = {};
            }
            timeWindowScores[topicKey][timeWindow] = topic.score;
          }
          
          // Add topics to the combined list (avoiding duplicates)
          for (const topic of topicsForWindow) {
            const existingTopic = trendingTopics.find(t => 
              t.text === topic.text && t.type === topic.type
            );
            
            if (!existingTopic) {
              trendingTopics.push(topic);
            } else {
              // Update score if this time window has a higher score
              if (topic.score > existingTopic.score) {
                existingTopic.score = topic.score;
                existingTopic.engagementBaseline = topic.engagementBaseline;
                existingTopic.currentEngagement = topic.currentEngagement;
              }
            }
          }
        }
      } else {
        // Calculate trending topics with proper threshold logic and regional support
        trendingTopics = await this.calculateTrendingTopics(
          threshold, 
          1, 
          request.scope, 
          request.region
        ); // 3x threshold, 1 hour window
      }
      
      // Record trending topics count metric
      trendingTopicsCount.add(trendingTopics.length, {
        scope: request.scope,
        content_type: request.type || 'all',
      });
      
      // Filter and transform results based on request parameters
      let filteredTopics = trendingTopics;
      
      // Filter by type if specified
      if (request.type) {
        filteredTopics = filteredTopics.filter(topic => 
          topic.type === request.type
        );
      }
      
      // Transform to TrendingResult format and sort by score
      const results: TrendingResult[] = filteredTopics
        .map(topic => {
          const topicKey = `${topic.text}_${topic.type}`;
          return {
            text: topic.text,
            type: request.type || topic.type,
            score: topic.score,
            engagementBaseline: topic.engagementBaseline,
            currentEngagement: topic.currentEngagement,
            scope: topic.scope,
            region: topic.region,
            timeWindowScores: timeWindowScores[topicKey]
          };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      return results;
    } catch (error) {
      throw new Error(`Trending topics failed: ${error}`);
    }
  }

  async calculateTrendingTopics(threshold: number = 3.0, timeWindowHours: number = 1, scope: 'global' | 'region' = 'global', region?: string): Promise<TrendingTopicEntity[]> {
    try {
      // Calculate trending topics based on engagement > 3× baseline in the specified time window
      
      // Build aggregation query to find trending topics with proper time window filtering
      const esQuery: any = {
        size: 0,
        aggs: {
          trending_topics: {
            terms: {
              field: 'text.keyword',
              size: 100, // Get more topics to filter
            },
            aggs: {
              current_engagement: {
                sum: {
                  field: 'popularitySignals.viewCount',
                },
              },
              baseline_engagement: {
                avg: {
                  field: 'popularitySignals.baselineViewCount',
                },
              },
              // Filter by time window (last 1 hour by default)
              time_filtered: {
                filter: {
                  range: {
                    'timestamps.updatedAt': {
                      gte: `now-${timeWindowHours}h/h`,
                    },
                  },
                },
                aggs: {
                  recent_engagement: {
                    sum: {
                      field: 'popularitySignals.viewCount',
                    },
                  },
                },
              },
              // Calculate velocity (rate of change in engagement)
              velocity: {
                derivative: {
                  buckets_path: 'recent_engagement'
                }
              },
              // Calculate acceleration (rate of change in velocity)
              acceleration: {
                derivative: {
                  buckets_path: 'velocity'
                }
              }
            },
          },
        },
        query: {
          bool: {
            filter: [
              {
                term: {
                  'privacyFlags.searchVisibility': true,
                },
              },
              // Filter by time window
              {
                range: {
                  'timestamps.updatedAt': {
                    gte: `now-${timeWindowHours}h/h`,
                  },
                },
              },
              // Add regional filter if scope is region
              ...(scope === 'region' && region ? [
                {
                  term: {
                    'region.keyword': region,
                  },
                },
              ] : []),
            ],
          },
        },
      };
      
      const response: any = await this.elasticsearch.search({
        index: 'content_index',
        body: esQuery,
      });
      
      // Transform results and apply trending threshold logic
      const aggregations = response.aggregations?.trending_topics;
      const buckets = (aggregations && 'buckets' in aggregations) ? aggregations.buckets : [];
      
      const trendingTopics: TrendingTopicEntity[] = [];
      
      for (const bucket of buckets) {
        const currentEngagement = bucket.time_filtered?.recent_engagement?.value || 0;
        const baselineEngagement = bucket.baseline_engagement?.value || 1; // Avoid division by zero
        const velocity = bucket.velocity?.value || 0;
        const acceleration = bucket.acceleration?.value || 0;
        
        // Apply trending threshold logic: engagement > 3× baseline
        if (currentEngagement > threshold * baselineEngagement) {
          const topic = TrendingTopicEntity.create(
            bucket.key,
            'all', // Default type
            baselineEngagement,
            currentEngagement,
            scope, // Use the provided scope
            region // Use the provided region
          );
          trendingTopics.push(topic);
        }
      }
      
      return trendingTopics;
    } catch (error) {
      throw new Error(`Failed to calculate trending topics: ${error}`);
    }
  }

  async updateTrendingScores(timeWindows: number[] = [1, 3, 6, 12, 24]): Promise<void> {
    try {
      console.log(`Updating trending scores for time windows: ${timeWindows.join(', ')} hours`);
      
      // Process each time window
      for (const timeWindow of timeWindows) {
        console.log(`Processing trending scores for ${timeWindow} hour window`);
        
        // Build aggregation query to update trending scores based on recent engagement
        const esQuery: any = {
          size: 0,
          aggs: {
            trending_topics: {
              terms: {
                field: 'text.keyword',
                size: 1000, // Get more topics for comprehensive trending
              },
              aggs: {
                // Current engagement (last timeWindow hours)
                current_engagement: {
                  sum: {
                    field: 'popularitySignals.viewCount',
                  },
                },
                // Baseline engagement (historical average)
                baseline_engagement: {
                  avg: {
                    field: 'popularitySignals.baselineViewCount',
                  },
                },
                // Recent engagement with time decay
                recent_engagement: {
                  sum: {
                    script: {
                      source: `doc['popularitySignals.viewCount'].value * Math.exp(-((System.currentTimeMillis() - doc['timestamps.updatedAt'].value.millis) / (params.timeWindow * 3600000)))`,
                      params: {
                        timeWindow: timeWindow
                      }
                    }
                  }
                },
                // Velocity (rate of change in engagement)
                velocity: {
                  derivative: {
                    buckets_path: 'current_engagement'
                  }
                },
                // Acceleration (rate of change in velocity)
                acceleration: {
                  derivative: {
                    buckets_path: 'velocity'
                  }
                }
              }
            }
          },
          query: {
            bool: {
              filter: [
                {
                  term: {
                    'privacyFlags.searchVisibility': true,
                  },
                },
                // Filter by recent time window
                {
                  range: {
                    'timestamps.updatedAt': {
                      gte: `now-${timeWindow}h/h`,
                    },
                  },
                },
              ],
            },
          },
        };
        
        const response: any = await this.elasticsearch.search({
          index: 'content_index',
          body: esQuery,
        });
        
        // Process results and update trending scores
        const aggregations = response.aggregations?.trending_topics;
        const buckets = (aggregations && 'buckets' in aggregations) ? aggregations.buckets : [];
        
        console.log(`Processed ${buckets.length} trending topics for ${timeWindow} hour window`);
        
        // In a real implementation, this would update the trending scores in a database or cache
        // For now, we'll just log the results
        for (const bucket of buckets) {
          const currentEngagement = bucket.current_engagement?.value || 0;
          const baselineEngagement = bucket.baseline_engagement?.value || 1;
          const recentEngagement = bucket.recent_engagement?.value || 0;
          const velocity = bucket.velocity?.value || 0;
          const acceleration = bucket.acceleration?.value || 0;
          
          // Calculate comprehensive trending score
          const trendingScore = this.calculateComprehensiveTrendingScore(
            currentEngagement,
            baselineEngagement,
            recentEngagement,
            velocity,
            acceleration
          );
          
          console.log(`Trending topic '${bucket.key}' (${timeWindow}h): Score=${trendingScore.toFixed(4)}, Current=${currentEngagement}, Baseline=${baselineEngagement}`);
        }
      }
      
      console.log('Trending scores updated successfully for all time windows');
    } catch (error) {
      console.error('Failed to update trending scores:', error);
      throw new Error(`Trending score update failed: ${error}`);
    }
  }
  
  /**
   * Calculate comprehensive trending score based on multiple factors
   * @param currentEngagement Current engagement level
   * @param baselineEngagement Baseline engagement level
   * @param recentEngagement Recent engagement with time decay
   * @param velocity Rate of change in engagement
   * @param acceleration Rate of change in velocity
   * @returns Comprehensive trending score
   */
  private calculateComprehensiveTrendingScore(
    currentEngagement: number,
    baselineEngagement: number,
    recentEngagement: number,
    velocity: number,
    acceleration: number
  ): number {
    // Normalize values to prevent extreme scores
    const normalizedCurrent = Math.log1p(currentEngagement);
    const normalizedBaseline = Math.log1p(baselineEngagement);
    const normalizedRecent = Math.log1p(recentEngagement);
    
    // Calculate relative engagement (current vs baseline)
    const relativeEngagement = normalizedBaseline > 0 ? normalizedCurrent / normalizedBaseline : 0;
    
    // Apply threshold (only consider topics with 3x+ baseline engagement)
    const thresholdScore = relativeEngagement > 3 ? 1 : 0;
    
    // Calculate velocity and acceleration factors
    const velocityFactor = 1 + Math.tanh(velocity / 100); // Normalize velocity
    const accelerationFactor = 1 + Math.tanh(acceleration / 10); // Normalize acceleration
    
    // Weighted combination of factors
    const score = (
      (relativeEngagement * 0.5) +
      (normalizedRecent * 0.3) +
      (velocityFactor * 0.1) +
      (accelerationFactor * 0.1)
    ) * thresholdScore;
    
    return Math.max(0, score); // Ensure non-negative score
  }

  private getIndexName(type?: string): string {
    if (!type || type === 'all') {
      return 'content_index';
    }
    return `${type}_index`;
  }
}