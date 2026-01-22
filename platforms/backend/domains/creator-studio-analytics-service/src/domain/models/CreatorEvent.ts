export enum EventType {
  METRIC_UPDATED = "metric.updated",
  SCHEDULE_CREATED = "schedule.created",
  PAYOUT_INITIATED = "payout.initiated",
  THRESHOLD_REACHED = "threshold.reached",
  CONTENT_CLAIMED = "content.claimed",
  COIN_EARNED = "coin.earned",
  COIN_SPENT = "coin.spent",
  SKILL_ROOM_PURCHASED = "skill.room.purchased",
  SKILL_ROOM_STARTED = "skill.room.started",
  SKILL_ROOM_COMPLETED = "skill.room.completed",
  FEATURE_UNLOCKED = "feature.unlocked",
  FEATURE_LOCKED = "feature.locked",
  VISIONDESK_ANALYTICS_VIEWED = "visiondesk.analytics.viewed",
  PROLINK_ANALYTICS_VIEWED = "prolink.analytics.viewed",
  PIXORA_ANALYTICS_VIEWED = "pixora.analytics.viewed",
  PRO_QUEST_COMPLETED = "pro.quest.completed",
  REWARD_CLAIMED = "reward.claimed",
  ENGAGEMENT_METRIC = "engagement.metric",
  VIEW_COUNTED = "view.counted",
}

export interface CreatorEvent {
  id: string;
  creatorId: string;
  videoId?: string;
  postId?: string;
  eventType: EventType;
  metricValues: Record<string, any>;
  timestamp: Date;
}
