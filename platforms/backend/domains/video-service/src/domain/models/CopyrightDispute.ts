export interface CopyrightDispute {
  id: string;
  matchId: string;
  videoId: string;
  filerUserId: string;
  reason: string;
  description?: string;
  status: 'pending' | 'under_review' | 'resolved' | 'dismissed' | 'escalated';
  resolution?: string;
  evidenceUrls: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}