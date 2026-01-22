import { FollowRequestRepository } from '../domain/repositories/FollowRequestRepository';

export class FollowRequestExpiryJob {
  constructor(private followRequestRepository: FollowRequestRepository) {}

  async run(): Promise<void> {
    try {
      const now = new Date();
      console.log(`Running follow request expiry job for ${now.toISOString()}`);
      
      const expiredCount = await this.followRequestRepository.expireRequests(now);
      
      console.log(`Expired ${expiredCount} follow requests`);
    } catch (error) {
      console.error('Error running follow request expiry job:', error);
      
      // Re-throw the error so it can be properly handled by the job scheduler
      throw error;
    }
  }
}