import { CreatorEvent, EventType } from "../../domain/models";

export interface AnalyticsService {
  getCreatorDashboard(creatorId: string): Promise<Record<string, any>>;
  getCreatorAnalytics(
    creatorId: string,
    metric: string,
    range: string,
  ): Promise<Record<string, any>>;
  logCreatorEvent(
    creatorId: string,
    eventType: EventType,
    metricValues: Record<string, any>,
    videoId?: string,
    postId?: string,
  ): Promise<CreatorEvent>;
  getEventsByCreator(
    creatorId: string,
    limit?: number,
    offset?: number,
  ): Promise<CreatorEvent[]>;
  
  // Coin Earnings functionality (FR-E1)
  getCreatorCoins(creatorId: string): Promise<number>;
  addCreatorCoins(creatorId: string, amount: number, reason: string): Promise<CreatorEvent>;
  spendCreatorCoins(creatorId: string, amount: number, reason: string): Promise<CreatorEvent>;
  
  // Paid Skill Rooms functionality (FR-E3)
  recordSkillRoomPurchase(creatorId: string, roomId: string, amount: number, currency: string): Promise<CreatorEvent>;
  recordSkillRoomEvent(creatorId: string, roomId: string, eventType: 'started' | 'completed'): Promise<CreatorEvent>;
  
  // Feature Unlock Rewards functionality (FR-GG5)
  unlockCreatorFeature(creatorId: string, featureId: string, cost?: number): Promise<CreatorEvent>;
  getUnlockedFeatures(creatorId: string): Promise<string[]>;
  
  // VisionDesk analytics (FR-VIS1)
  getVisionDeskAnalytics(creatorId: string, range: string): Promise<Record<string, any>>;
  
  // ProLink analytics (FR-PRO2)
  getProLinkAnalytics(creatorId: string, range: string): Promise<Record<string, any>>;
  
  // Pixora analytics (FR-PIX2)
  getPixoraAnalytics(creatorId: string, range: string): Promise<Record<string, any>>;
  
  // Quest and reward functionality
  completeProQuest(creatorId: string, questId: string): Promise<CreatorEvent>;
  claimReward(creatorId: string, rewardId: string): Promise<CreatorEvent>;
  
  // Engagement metrics
  recordEngagement(creatorId: string, engagementType: string, value: number): Promise<CreatorEvent>;
  recordView(creatorId: string, contentId: string, contentType: string): Promise<CreatorEvent>;
}
