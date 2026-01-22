import { Schedule, ScheduleStatus } from "../../domain/models";
import { ScheduleRepository } from "../../domain/repositories";
import { ScheduleService } from "./ScheduleService";

export class ScheduleServiceImpl implements ScheduleService {
  constructor(private scheduleRepository: ScheduleRepository) {}

  async getSchedule(id: string): Promise<Schedule | null> {
    return this.scheduleRepository.findById(id);
  }

  async getSchedulesByCreator(creatorId: string): Promise<Schedule[]> {
    return this.scheduleRepository.findByCreatorId(creatorId);
  }

  async createSchedule(
    creatorId: string,
    postSpec: Record<string, any>,
    scheduledAt: Date,
    scheduleToken: string,
  ): Promise<Schedule> {
    return this.scheduleRepository.create({
      creatorId,
      postSpec,
      scheduledAt,
      status: ScheduleStatus.DRAFT,
      scheduleToken,
    });
  }

  async updateScheduleStatus(
    id: string,
    status: ScheduleStatus,
  ): Promise<Schedule> {
    return this.scheduleRepository.updateStatus(id, status);
  }

  async deleteSchedule(id: string): Promise<boolean> {
    return this.scheduleRepository.delete(id);
  }

  async executeScheduledPosts(): Promise<void> {
    const now = new Date();
    const scheduledPosts =
      await this.scheduleRepository.findScheduledBefore(now);

    for (const schedule of scheduledPosts) {
      if (
        schedule.status === ScheduleStatus.SCHEDULED &&
        schedule.scheduledAt <= now
      ) {
        // Execute the scheduled post
        // This would involve calling the social feed service to publish the post
        await this.scheduleRepository.updateStatus(
          schedule.id,
          ScheduleStatus.PUBLISHED,
        );
      }
    }
  }
}
