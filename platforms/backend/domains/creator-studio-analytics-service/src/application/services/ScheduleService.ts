import { Schedule, ScheduleStatus } from "../../domain/models";

export interface ScheduleService {
  getSchedule(id: string): Promise<Schedule | null>;
  getSchedulesByCreator(creatorId: string): Promise<Schedule[]>;
  createSchedule(
    creatorId: string,
    postSpec: Record<string, any>,
    scheduledAt: Date,
    scheduleToken: string,
  ): Promise<Schedule>;
  updateScheduleStatus(id: string, status: ScheduleStatus): Promise<Schedule>;
  deleteSchedule(id: string): Promise<boolean>;
  executeScheduledPosts(): Promise<void>;
}
