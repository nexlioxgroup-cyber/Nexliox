export enum ScheduleStatus {
  DRAFT = "draft",
  SCHEDULED = "scheduled",
  PUBLISHED = "published",
  FAILED = "failed",
  CANCELLED = "cancelled",
}

export interface Schedule {
  id: string;
  creatorId: string;
  postSpec: Record<string, any>;
  scheduledAt: Date;
  status: ScheduleStatus;
  scheduleToken: string;
  createdAt: Date;
  updatedAt: Date;
}
