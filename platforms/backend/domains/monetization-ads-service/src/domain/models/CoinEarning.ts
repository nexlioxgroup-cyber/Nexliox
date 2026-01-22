export interface CoinEarning {
  id: string;
  userId: string;
  amount: number;
  reason: string;
  sourceType: string;  // 'ad_impression', 'ad_click', 'skill_room', 'quest_completion', 'badge_earned', etc.
  sourceId?: string;   // ID of the source that generated coins (e.g., impression_id, click_id)
  metadata?: Record<string, any>;
  createdAt: Date;
}

export enum CoinSourceType {
  AD_IMPRESSION = 'ad_impression',
  AD_CLICK = 'ad_click',
  SKILL_ROOM = 'skill_room',
  QUEST_COMPLETION = 'quest_completion',
  BADGE_EARNED = 'badge_earned',
  FEATURE_UNLOCK = 'feature_unlock',
  REFERRAL_BONUS = 'referral_bonus',
  DAILY_LOGIN = 'daily_login',
  CONTENT_CREATION = 'content_creation'
}