import { Schedule, ScheduleStatus } from "../models/Schedule";

export interface ScheduleRepository {
  findById(id: string): Promise<Schedule | null>;
  findByCreatorId(creatorId: string): Promise<Schedule[]>;
  findByScheduleToken(token: string): Promise<Schedule | null>;
  create(
    schedule: Omit<Schedule, "id" | "createdAt" | "updatedAt">,
  ): Promise<Schedule>;
  update(id: string, updates: Partial<Schedule>): Promise<Schedule>;
  updateStatus(id: string, status: ScheduleStatus): Promise<Schedule>;
  delete(id: string): Promise<boolean>;
  findScheduledBefore(date: Date): Promise<Schedule[]>;
}
