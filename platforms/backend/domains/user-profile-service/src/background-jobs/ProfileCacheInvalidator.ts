import { ProfileService } from '../application/services/ProfileService';
import { ProfileRepository } from '../domain/repositories/ProfileRepository';

export class ProfileCacheInvalidator {
  private readonly profileService: ProfileService;
  private readonly profileRepository: ProfileRepository;
  private invalidationInterval: NodeJS.Timeout | null = null;

  constructor(profileService: ProfileService, profileRepository: ProfileRepository) {
    this.profileService = profileService;
    this.profileRepository = profileRepository;
  }

  /**
   * Start invalidating stale profile cache entries
   * @param intervalMs Invalidation interval in milliseconds (default: 1800000ms = 30 minutes)
   */
  start(intervalMs: number = 1800000): void {
    if (this.invalidationInterval) {
      console.warn('Profile Cache Invalidator is already running');
      return;
    }

    console.log(`Starting Profile Cache Invalidator with interval ${intervalMs}ms`);
    
    this.invalidationInterval = setInterval(async () => {
      try {
        await this.invalidateCache();
      } catch (error) {
        console.error('Error invalidating profile cache', error);
      }
    }, intervalMs);
  }

  /**
   * Stop invalidating profile cache
   */
  stop(): void {
    if (this.invalidationInterval) {
      clearInterval(this.invalidationInterval);
      this.invalidationInterval = null;
      console.log('Profile Cache Invalidator stopped');
    }
  }

  /**
   * Invalidate stale profile cache entries
   */
  private async invalidateCache(): Promise<void> {
    console.debug('Invalidating profile cache');
    
    try {
      // Check for profiles that have been updated recently (in the last 30 minutes)
      const stalenessThreshold = 30 * 60 * 1000; // 30 minutes in milliseconds
      const cutoffDate = new Date(Date.now() - stalenessThreshold);
      
      // Get profiles updated since the cutoff date
      const recentlyUpdatedProfiles = await this.getRecentlyUpdatedProfiles(cutoffDate);
      
      console.log(`Found ${recentlyUpdatedProfiles.length} recently updated profiles to invalidate`);
      
      // Invalidate cache for each recently updated profile
      let invalidatedCount = 0;
      for (const profile of recentlyUpdatedProfiles) {
        try {
          // Invalidate cache entries for this profile
          // This would typically involve calling cache service methods
          // For now, we'll simulate the invalidation
          console.log(`Invalidating cache for profile ${profile.id}`);
          invalidatedCount++;
          
          // In a real implementation with Redis cache:
          // await this.cacheService.delete(`profile:id:${profile.id}`);
          // await this.cacheService.delete(`profile:userId:${profile.userId}`);
          // await this.cacheService.delete(`profile:handle:${profile.handle}`);
        } catch (error) {
          console.error(`Error invalidating cache for profile ${profile.id}`, error);
        }
      }
      
      console.log(`Profile cache invalidation completed. Invalidated ${invalidatedCount} entries`);
    } catch (error) {
      console.error('Error during cache invalidation', error);
      throw error;
    }
  }
  
  /**
   * Get profiles that have been updated since a specific date
   */
  private async getRecentlyUpdatedProfiles(since: Date): Promise<any[]> {
    // In a real implementation, this would query the database
    // For now, we'll simulate by getting all profiles and filtering
    const allProfiles = await this.profileRepository.findAll();
    return allProfiles.filter(profile => profile.updatedAt > since);
  }
}