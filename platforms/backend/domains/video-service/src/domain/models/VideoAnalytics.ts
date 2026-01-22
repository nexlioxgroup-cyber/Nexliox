export interface VideoAnalytics {
  id: string;
  videoId: string;
  userId: string;
  // Engagement metrics
  totalWatchTime: number;
  averageViewDuration: number;
  completionRate: number;
  // Geographic distribution
  viewByCountry: Record<string, number>;
  // Device analytics
  viewByDevice: Record<string, number>;
  // Time-based analytics
  viewByHour: Record<number, number>;
  viewByDay: Record<string, number>;
  // Interaction metrics
  likes: number;
  dislikes: number;
  shares: number;
  comments: number;
  // Fraud detection metrics
  duplicateViews: number;
  suspiciousActivity: number;
  // Monetization metrics
  adViews: number;
  adRevenue: number;
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
}