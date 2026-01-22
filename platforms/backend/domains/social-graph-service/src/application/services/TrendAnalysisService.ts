import { LocalTrend } from './SocialGraphService';

export interface TrendAnalysisService {
  /**
   * Get local stories and trends for a specific location
   * @param latitude The latitude of the location
   * @param longitude The longitude of the location
   * @param radiusKm The radius in kilometers to consider for local trends
   * @param limit The maximum number of stories/trends to return
   * @returns Array of local stories and trends
   */
  getLocalTrends(
    latitude: number,
    longitude: number,
    radiusKm: number,
    limit?: number
  ): Promise<LocalTrend[]>;

  /**
   * Get trending topics for a location
   * @param latitude The latitude of the location
   * @param longitude The longitude of the location
   * @param radiusKm The radius in kilometers to consider
   * @param limit The maximum number of trends to return
   * @returns Array of trending topic names
   */
  getTrendingTopics(
    latitude: number,
    longitude: number,
    radiusKm: number,
    limit?: number
  ): Promise<string[]>;

  /**
   * Update trend data based on user activity
   * @param latitude The latitude of the location
   * @param longitude The longitude of the location
   * @param topic The topic that's trending
   * @param engagementCount Additional engagement count
   */
  updateTrendData(
    latitude: number,
    longitude: number,
    topic: string,
    engagementCount: number
  ): Promise<void>;
}

export class TrendAnalysisServiceImpl implements TrendAnalysisService {
  private trends: LocalTrend[] = [];

  async getLocalTrends(
    latitude: number,
    longitude: number,
    radiusKm: number,
    limit: number = 10
  ): Promise<LocalTrend[]> {
    // Filter trends by location and radius
    const filteredTrends = this.trends.filter(trend => {
      const distance = this.calculateDistance(
        { latitude, longitude },
        trend.location
      );
      return distance <= radiusKm;
    });

    // Sort by engagement count (descending) and return up to the limit
    return filteredTrends
      .sort((a, b) => b.engagementCount - a.engagementCount)
      .slice(0, limit);
  }

  async getTrendingTopics(
    latitude: number,
    longitude: number,
    radiusKm: number,
    limit: number = 10
  ): Promise<string[]> {
    const trends = await this.getLocalTrends(latitude, longitude, radiusKm, 100); // Get more than needed
    const topicCounts: { [key: string]: number } = {};

    // Count occurrences of topics
    for (const trend of trends) {
      const topic = trend.title.toLowerCase();
      topicCounts[topic] = (topicCounts[topic] || 0) + trend.engagementCount;
    }

    // Sort by count and return top topics
    return Object.entries(topicCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(entry => entry[0]);
  }

  async updateTrendData(
    latitude: number,
    longitude: number,
    topic: string,
    engagementCount: number
  ): Promise<void> {
    // Check if a similar trend already exists in the location
    const existingTrendIndex = this.trends.findIndex(trend => {
      const distance = this.calculateDistance(trend.location, { latitude, longitude });
      return distance <= 5 && trend.title.toLowerCase() === topic.toLowerCase(); // 5km radius for similar trends
    });

    if (existingTrendIndex !== -1) {
      // Update existing trend
      this.trends[existingTrendIndex].engagementCount += engagementCount;
      this.trends[existingTrendIndex].createdAt = new Date();
    } else {
      // Create new trend
      this.trends.push({
        id: `trend_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: topic,
        description: `Trending topic in your area: ${topic}`,
        location: { latitude, longitude },
        radiusKm,
        engagementCount,
        createdAt: new Date(),
        metadata: { category: 'local', source: 'user_activity' }
      });
    }

    // Keep only the most recent trends (cleanup old ones)
    const now = new Date();
    this.trends = this.trends.filter(trend => {
      const ageInHours = (now.getTime() - trend.createdAt.getTime()) / (1000 * 60 * 60);
      return ageInHours < 24 * 7; // Keep trends for 7 days
    });
  }

  private calculateDistance(loc1: { latitude: number; longitude: number }, loc2: { latitude: number; longitude: number }): number {
    // Haversine formula to calculate distance between two points on Earth
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(loc2.latitude - loc1.latitude);
    const dLon = this.toRadians(loc2.longitude - loc1.longitude);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(loc1.latitude)) * 
      Math.cos(this.toRadians(loc2.latitude)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}