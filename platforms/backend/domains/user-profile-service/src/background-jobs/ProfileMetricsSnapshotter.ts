import { ProfileService } from '../application/services/ProfileService';
import { ProfileRepository } from '../domain/repositories/ProfileRepository';

export class ProfileMetricsSnapshotter {
  private readonly profileService: ProfileService;
  private readonly profileRepository: ProfileRepository;
  private snapshotInterval: NodeJS.Timeout | null = null;

  constructor(profileService: ProfileService, profileRepository: ProfileRepository) {
    this.profileService = profileService;
    this.profileRepository = profileRepository;
  }

  /**
   * Start taking snapshots of profile metrics
   * @param intervalMs Snapshot interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.snapshotInterval) {
      console.warn('Profile Metrics Snapshotter is already running');
      return;
    }

    console.log(`Starting Profile Metrics Snapshotter with interval ${intervalMs}ms`);
    
    this.snapshotInterval = setInterval(async () => {
      try {
        await this.takeSnapshots();
      } catch (error) {
        console.error('Error taking profile metrics snapshots', error);
      }
    }, intervalMs);
  }

  /**
   * Stop taking snapshots of profile metrics
   */
  stop(): void {
    if (this.snapshotInterval) {
      clearInterval(this.snapshotInterval);
      this.snapshotInterval = null;
      console.log('Profile Metrics Snapshotter stopped');
    }
  }

  /**
   * Take snapshots of profile metrics and store them in ClickHouse
   */
  private async takeSnapshots(): Promise<void> {
    console.debug('Taking profile metrics snapshots');
    
    try {
      // Get all profiles
      const profiles = await this.profileRepository.findAll();
      
      console.log(`Taking metrics snapshots for ${profiles.length} profiles`);
      
      // Process each profile
      let snapshotCount = 0;
      for (const profile of profiles) {
        try {
          // Calculate current metrics
          const metrics = await this.calculateProfileMetrics(profile);
          
          // In a real implementation, we would store these metrics in ClickHouse
          // For now, we'll just log them
          console.log(`Profile ${profile.id} metrics:`, metrics);
          
          // Update the profile's metrics snapshot
          await this.profileRepository.update(profile.id, {
            metricsSnapshot: metrics
          });
          
          snapshotCount++;
        } catch (error) {
          console.error(`Error taking snapshot for profile ${profile.id}`, error);
        }
      }
      
      console.log(`Profile metrics snapshots completed. Processed ${snapshotCount} profiles`);
    } catch (error) {
      console.error('Error during profile metrics snapshots', error);
      throw error;
    }
  }
  
  /**
   * Calculate current metrics for a profile
   */
  private async calculateProfileMetrics(profile: any): Promise<any> {
    // Get followers count
    const followers = await this.profileRepository.getFollowers(profile.userId);
    const followersCount = followers.length;
    
    // Get following count
    const following = await this.profileRepository.getFollowing(profile.userId);
    const followingCount = following.length;
    
    // In a real implementation, we would also get posts count from the social feed service
    // For now, we'll use the existing value or default to 0
    const postsCount = profile.metricsSnapshot?.postsCount || 0;
    
    // Calculate reputation score (simplified implementation)
    // In a real implementation, this would be more complex
    const reputationScore = Math.min(100, followersCount * 0.5 + followingCount * 0.1 + postsCount * 2);
    
    return {
      followersCount,
      followingCount,
      postsCount,
      reputationScore
    };
  }
}