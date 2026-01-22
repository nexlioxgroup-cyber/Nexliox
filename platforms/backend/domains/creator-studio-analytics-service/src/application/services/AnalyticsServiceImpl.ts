import { CreatorEvent, EventType } from "../../domain/models";
import { CreatorEventRepository } from "../../domain/repositories";
import { AnalyticsService } from "./AnalyticsService";

export class AnalyticsServiceImpl implements AnalyticsService {
  constructor(private creatorEventRepository: CreatorEventRepository) {}

  async getCreatorDashboard(creatorId: string): Promise<Record<string, any>> {
    // Get recent events for the creator
    const recentEvents = await this.creatorEventRepository.findByCreatorId(
      creatorId,
      50,
      0,
    );

    // Calculate metrics
    const metrics: Record<string, any> = {
      totalEvents: recentEvents.length,
      eventTypes: {} as Record<EventType, number>,
      recentActivity: recentEvents.slice(0, 10).map((event) => ({
        type: event.eventType,
        timestamp: event.timestamp,
        metrics: event.metricValues,
      })),
    };

    // Count event types
    recentEvents.forEach((event) => {
      if (!metrics.eventTypes[event.eventType]) {
        metrics.eventTypes[event.eventType] = 0;
      }
      metrics.eventTypes[event.eventType]++;
    });

    return {
      creatorId,
      metrics,
      lastUpdated: new Date(),
    };
  }

  async getCreatorAnalytics(
    creatorId: string,
    metric: string,
    range: string,
  ): Promise<Record<string, any>> {
    // Parse range (e.g., "7d", "30d", "1y")
    const now = new Date();
    let startDate = new Date(now);

    if (range.endsWith("d")) {
      const days = parseInt(range.replace("d", ""));
      startDate.setDate(startDate.getDate() - days);
    } else if (range.endsWith("m")) {
      const months = parseInt(range.replace("m", ""));
      startDate.setMonth(startDate.getMonth() - months);
    } else if (range.endsWith("y")) {
      const years = parseInt(range.replace("y", ""));
      startDate.setFullYear(startDate.getFullYear() - years);
    }

    // Get events in the specified range
    const events = await this.creatorEventRepository.findEventsAfter(
      creatorId,
      startDate,
    );

    // Filter events by metric if specified
    let filteredEvents = events;
    if (metric && metric !== "all") {
      filteredEvents = events.filter(
        (event) =>
          event.metricValues && event.metricValues[metric] !== undefined,
      );
    }

    // Aggregate data
    const aggregatedData: Record<string, any> = {
      totalEvents: filteredEvents.length,
      dateRange: {
        start: startDate,
        end: now,
      },
      dataPoints: [] as any[],
    };

    // Group by day for time series data
    const dailyData: Record<string, any> = {};

    filteredEvents.forEach((event) => {
      const dateKey = event.timestamp.toISOString().split("T")[0]; // YYYY-MM-DD
      if (!dailyData[dateKey]) {
        dailyData[dateKey] = {
          date: dateKey,
          count: 0,
          metrics: {} as Record<string, number[]>,
        };
      }

      dailyData[dateKey].count++;

      // Aggregate metric values
      if (event.metricValues) {
        Object.keys(event.metricValues).forEach((key) => {
          if (!dailyData[dateKey].metrics[key]) {
            dailyData[dateKey].metrics[key] = [];
          }
          dailyData[dateKey].metrics[key].push(event.metricValues[key]);
        });
      }
    });

    // Calculate averages for each day
    Object.keys(dailyData).forEach((date) => {
      const dayData = dailyData[date];
      const averagedMetrics: Record<string, number> = {};

      Object.keys(dayData.metrics).forEach((metricKey) => {
        const values = dayData.metrics[metricKey];
        const sum = values.reduce((a: number, b: number) => a + b, 0);
        averagedMetrics[metricKey] =
          values.length > 0 ? sum / values.length : 0;
      });

      aggregatedData.dataPoints.push({
        date: dayData.date,
        count: dayData.count,
        metrics: averagedMetrics,
      });
    });

    // Sort by date
    aggregatedData.dataPoints.sort(
      (a: any, b: any) =>
        new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    return aggregatedData;
  }

  async logCreatorEvent(
    creatorId: string,
    eventType: EventType,
    metricValues: Record<string, any>,
    videoId?: string,
    postId?: string,
  ): Promise<CreatorEvent> {
    return this.creatorEventRepository.create({
      creatorId,
      eventType,
      metricValues,
      videoId,
      postId,
    });
  }

  async getEventsByCreator(
    creatorId: string,
    limit?: number,
    offset?: number,
  ): Promise<CreatorEvent[]> {
    return this.creatorEventRepository.findByCreatorId(
      creatorId,
      limit,
      offset,
    );
  }

  // Coin Earnings functionality (FR-E1)
  async getCreatorCoins(creatorId: string): Promise<number> {
    const events = await this.creatorEventRepository.findByCreatorId(creatorId);
    let coins = 0;
    
    events.forEach(event => {
      if (event.eventType === EventType.COIN_EARNED) {
        coins += event.metricValues.amount || 0;
      } else if (event.eventType === EventType.COIN_SPENT) {
        coins -= event.metricValues.amount || 0;
      }
    });
    
    return Math.max(0, coins); // Ensure non-negative coins
  }

  async addCreatorCoins(creatorId: string, amount: number, reason: string): Promise<CreatorEvent> {
    return this.creatorEventRepository.create({
      creatorId,
      eventType: EventType.COIN_EARNED,
      metricValues: {
        amount,
        reason,
        timestamp: new Date().toISOString()
      },
    });
  }

  async spendCreatorCoins(creatorId: string, amount: number, reason: string): Promise<CreatorEvent> {
    // Check if creator has enough coins
    const currentCoins = await this.getCreatorCoins(creatorId);
    if (currentCoins < amount) {
      throw new Error(`Insufficient coins. Current: ${currentCoins}, Required: ${amount}`);
    }
    
    return this.creatorEventRepository.create({
      creatorId,
      eventType: EventType.COIN_SPENT,
      metricValues: {
        amount,
        reason,
        timestamp: new Date().toISOString()
      },
    });
  }

  // Paid Skill Rooms functionality (FR-E3)
  async recordSkillRoomPurchase(creatorId: string, roomId: string, amount: number, currency: string): Promise<CreatorEvent> {
    return this.creatorEventRepository.create({
      creatorId,
      eventType: EventType.SKILL_ROOM_PURCHASED,
      metricValues: {
        roomId,
        amount,
        currency,
        timestamp: new Date().toISOString()
      },
    });
  }

  async recordSkillRoomEvent(creatorId: string, roomId: string, eventType: 'started' | 'completed'): Promise<CreatorEvent> {
    const eventEnum = eventType === 'started' ? EventType.SKILL_ROOM_STARTED : EventType.SKILL_ROOM_COMPLETED;
    return this.creatorEventRepository.create({
      creatorId,
      eventType: eventEnum,
      metricValues: {
        roomId,
        timestamp: new Date().toISOString()
      },
    });
  }

  // Feature Unlock Rewards functionality (FR-GG5)
  async unlockCreatorFeature(creatorId: string, featureId: string, cost?: number): Promise<CreatorEvent> {
    if (cost) {
      await this.spendCreatorCoins(creatorId, cost, `Unlock feature: ${featureId}`);
    }
    
    return this.creatorEventRepository.create({
      creatorId,
      eventType: EventType.FEATURE_UNLOCKED,
      metricValues: {
        featureId,
        cost,
        timestamp: new Date().toISOString()
      },
    });
  }

  async getUnlockedFeatures(creatorId: string): Promise<string[]> {
    const events = await this.creatorEventRepository.findByCreatorId(creatorId);
    const unlockedFeatures = new Set<string>();
    
    events.forEach(event => {
      if (event.eventType === EventType.FEATURE_UNLOCKED && event.metricValues.featureId) {
        unlockedFeatures.add(event.metricValues.featureId);
      }
    });
    
    return Array.from(unlockedFeatures);
  }

  // VisionDesk analytics (FR-VIS1)
  async getVisionDeskAnalytics(creatorId: string, range: string): Promise<Record<string, any>> {
    const now = new Date();
    let startDate = new Date(now);

    if (range.endsWith('d')) {
      const days = parseInt(range.replace('d', ''));
      startDate.setDate(startDate.getDate() - days);
    } else if (range.endsWith('m')) {
      const months = parseInt(range.replace('m', ''));
      startDate.setMonth(startDate.getMonth() - months);
    } else if (range.endsWith('y')) {
      const years = parseInt(range.replace('y', ''));
      startDate.setFullYear(startDate.getFullYear() - years);
    }

    const events = await this.creatorEventRepository.findEventsAfter(creatorId, startDate);
    
    // Filter for vision-related events
    const visionEvents = events.filter(event => 
      event.eventType === EventType.VISIONDESK_ANALYTICS_VIEWED ||
      event.eventType === EventType.VIEW_COUNTED ||
      event.eventType === EventType.ENGAGEMENT_METRIC
    );
    
    // Calculate metrics
    const metrics: Record<string, any> = {
      totalViews: 0,
      totalEngagement: 0,
      sessions: 0,
      averageViewTime: 0,
      topContent: [],
      engagementRate: 0,
      dateRange: {
        start: startDate,
        end: now,
      },
    };
    
    visionEvents.forEach(event => {
      if (event.eventType === EventType.VIEW_COUNTED) {
        metrics.totalViews += event.metricValues.value || 1;
      }
      if (event.eventType === EventType.ENGAGEMENT_METRIC) {
        metrics.totalEngagement += event.metricValues.value || 0;
      }
      if (event.eventType === EventType.VISIONDESK_ANALYTICS_VIEWED) {
        metrics.sessions++;
      }
    });
    
    return metrics;
  }

  // ProLink analytics (FR-PRO2)
  async getProLinkAnalytics(creatorId: string, range: string): Promise<Record<string, any>> {
    const now = new Date();
    let startDate = new Date(now);

    if (range.endsWith('d')) {
      const days = parseInt(range.replace('d', ''));
      startDate.setDate(startDate.getDate() - days);
    } else if (range.endsWith('m')) {
      const months = parseInt(range.replace('m', ''));
      startDate.setMonth(startDate.getMonth() - months);
    } else if (range.endsWith('y')) {
      const years = parseInt(range.replace('y', ''));
      startDate.setFullYear(startDate.getFullYear() - years);
    }

    const events = await this.creatorEventRepository.findEventsAfter(creatorId, startDate);
    
    // Filter for pro-link related events
    const proEvents = events.filter(event => 
      event.eventType === EventType.PROLINK_ANALYTICS_VIEWED ||
      event.eventType === EventType.COIN_EARNED ||
      event.eventType === EventType.COIN_SPENT
    );
    
    // Calculate metrics
    const metrics: Record<string, any> = {
      totalCoinsEarned: 0,
      totalCoinsSpent: 0,
      sessions: 0,
      proFeaturesUsed: 0,
      questsCompleted: 0,
      dateRange: {
        start: startDate,
        end: now,
      },
    };
    
    proEvents.forEach(event => {
      if (event.eventType === EventType.COIN_EARNED) {
        metrics.totalCoinsEarned += event.metricValues.amount || 0;
      }
      if (event.eventType === EventType.COIN_SPENT) {
        metrics.totalCoinsSpent += event.metricValues.amount || 0;
      }
      if (event.eventType === EventType.PROLINK_ANALYTICS_VIEWED) {
        metrics.sessions++;
      }
      if (event.eventType === EventType.PRO_QUEST_COMPLETED) {
        metrics.questsCompleted++;
      }
    });
    
    return metrics;
  }

  // Pixora analytics (FR-PIX2)
  async getPixoraAnalytics(creatorId: string, range: string): Promise<Record<string, any>> {
    const now = new Date();
    let startDate = new Date(now);

    if (range.endsWith('d')) {
      const days = parseInt(range.replace('d', ''));
      startDate.setDate(startDate.getDate() - days);
    } else if (range.endsWith('m')) {
      const months = parseInt(range.replace('m', ''));
      startDate.setMonth(startDate.getMonth() - months);
    } else if (range.endsWith('y')) {
      const years = parseInt(range.replace('y', ''));
      startDate.setFullYear(startDate.getFullYear() - years);
    }

    const events = await this.creatorEventRepository.findEventsAfter(creatorId, startDate);
    
    // Filter for pixora-related events
    const pixoraEvents = events.filter(event => 
      event.eventType === EventType.PIXORA_ANALYTICS_VIEWED ||
      event.eventType === EventType.FEATURE_UNLOCKED
    );
    
    // Calculate metrics
    const metrics: Record<string, any> = {
      sessions: 0,
      featuresUnlocked: 0,
      creatorModeEnabled: false,
      customizations: 0,
      dateRange: {
        start: startDate,
        end: now,
      },
    };
    
    pixoraEvents.forEach(event => {
      if (event.eventType === EventType.PIXORA_ANALYTICS_VIEWED) {
        metrics.sessions++;
      }
      if (event.eventType === EventType.FEATURE_UNLOCKED) {
        metrics.featuresUnlocked++;
      }
    });
    
    return metrics;
  }

  // Quest and reward functionality
  async completeProQuest(creatorId: string, questId: string): Promise<CreatorEvent> {
    return this.creatorEventRepository.create({
      creatorId,
      eventType: EventType.PRO_QUEST_COMPLETED,
      metricValues: {
        questId,
        timestamp: new Date().toISOString()
      },
    });
  }

  async claimReward(creatorId: string, rewardId: string): Promise<CreatorEvent> {
    return this.creatorEventRepository.create({
      creatorId,
      eventType: EventType.REWARD_CLAIMED,
      metricValues: {
        rewardId,
        timestamp: new Date().toISOString()
      },
    });
  }

  // Engagement metrics
  async recordEngagement(creatorId: string, engagementType: string, value: number): Promise<CreatorEvent> {
    return this.creatorEventRepository.create({
      creatorId,
      eventType: EventType.ENGAGEMENT_METRIC,
      metricValues: {
        engagementType,
        value,
        timestamp: new Date().toISOString()
      },
    });
  }

  async recordView(creatorId: string, contentId: string, contentType: string): Promise<CreatorEvent> {
    return this.creatorEventRepository.create({
      creatorId,
      eventType: EventType.VIEW_COUNTED,
      metricValues: {
        contentId,
        contentType,
        timestamp: new Date().toISOString()
      },
    });
  }
}
