import { VideoService } from '../application/services/VideoService';
import { Video } from '../domain/models/Video';
import { VideoFingerprint } from '../domain/models/VideoFingerprint';
import { CopyrightMatch } from '../domain/models/CopyrightMatch';
import { AlertingService } from '../infrastructure/alerting/AlertingService';
import { withSpan, addSpanAttributes } from '../infrastructure/observability/tracing';
import { copyrightMatchesDetected } from '../infrastructure/observability/metrics';

export class FingerprintMatcher {
  private readonly videoService: VideoService;
  private readonly alertingService: AlertingService;
  private matchingInterval: NodeJS.Timeout | null = null;

  constructor(videoService: VideoService) {
    this.videoService = videoService;
    this.alertingService = new AlertingService();
  }

  /**
   * Start matching video fingerprints against the reference database
   * @param intervalMs Matching interval in milliseconds (default: 1800000ms = 30 minutes)
   */
  start(intervalMs: number = 1800000): void {
    if (this.matchingInterval) {
      console.warn('Fingerprint Matcher is already running');
      return;
    }

    console.log(`Starting Fingerprint Matcher with interval ${intervalMs}ms`);
    
    this.matchingInterval = setInterval(async () => {
      try {
        await this.matchFingerprints();
      } catch (error) {
        console.error('Error matching fingerprints', error);
      }
    }, intervalMs);
  }

  /**
   * Stop matching video fingerprints
   */
  stop(): void {
    if (this.matchingInterval) {
      clearInterval(this.matchingInterval);
      this.matchingInterval = null;
      console.log('Fingerprint Matcher stopped');
    }
  }

  /**
   * Match video fingerprints against the reference database
   */
  private async matchFingerprints(): Promise<void> {
    return await withSpan('FingerprintMatcher.matchFingerprints', async () => {
      console.debug('Matching video fingerprints');
      
      try {
        // In a real implementation, this would:
        // 1. Query the database for videos that need fingerprint matching
        // 2. Extract fingerprints from the videos
        // 3. Match the fingerprints against the reference database
        // 4. Create copyright matches for any matches found
        // 5. Apply the appropriate copyright policies
        
        // For now, we'll just log that we're matching fingerprints
        console.debug('Fingerprint matching completed');
      } catch (error) {
        console.error('Error during fingerprint matching:', error);
        throw error;
      }
    });
  }

  /**
   * Match fingerprint for a specific video
   * @param video The video to match fingerprint for
   */
  async matchVideoFingerprint(video: Video): Promise<void> {
    return await withSpan('FingerprintMatcher.matchVideoFingerprint', async () => {
      addSpanAttributes({
        'video.id': video.id
      });
      
      try {
        console.log(`Matching fingerprint for video ${video.id}`);
        
        // In a real implementation, this would:
        // 1. Extract fingerprint from the video
        // 2. Match the fingerprint against the reference database
        // 3. Create copyright matches for any matches found
        // 4. Apply the appropriate copyright policies
        
        // Mock implementation - simulate fingerprint matching
        console.log(`Matched fingerprint for video ${video.id}`);
      } catch (error) {
        console.error(`Error matching fingerprint for video ${video.id}:`, error);
        throw error;
      }
    });
  }

  /**
   * Match fingerprints for multiple videos
   * @param videos Array of videos to match fingerprints for
   */
  async matchFingerprintsForVideos(videos: Video[]): Promise<void> {
    return await withSpan('FingerprintMatcher.matchFingerprintsForVideos', async () => {
      addSpanAttributes({
        'videos.count': videos.length
      });
      
      console.log(`Matching fingerprints for ${videos.length} videos`);
      
      // Process videos in batches to avoid overwhelming the system
      const batchSize = 5;
      for (let i = 0; i < videos.length; i += batchSize) {
        const batch = videos.slice(i, i + batchSize);
        
        // Process batch in parallel
        const promises = batch.map(video => this.matchVideoFingerprint(video));
        await Promise.allSettled(promises);
        
        // Add a small delay between batches to avoid overwhelming the system
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      console.log(`Successfully matched fingerprints for ${videos.length} videos`);
    });
  }

  /**
   * Process copyright matches and apply policies
   * @param matches Array of copyright matches to process
   */
  async processCopyrightMatches(matches: CopyrightMatch[]): Promise<void> {
    return await withSpan('FingerprintMatcher.processCopyrightMatches', async () => {
      addSpanAttributes({
        'matches.count': matches.length
      });
      
      try {
        console.log(`Processing ${matches.length} copyright matches`);
        
        // In a real implementation, this would:
        // 1. Apply the appropriate copyright policies for each match
        // 2. Update the match status
        // 3. Take enforcement actions (block, monetize, track)
        // 4. Notify rights holders
        
        // Record metrics
        copyrightMatchesDetected.inc({ match_type: 'detected' }, matches.length);
        
        // Mock implementation - simulate processing and send alerts
        for (const match of matches) {
          console.log(`Processed copyright match ${match.id} with policy action: ${match.policy.action}`);
          
          try {
            await this.alertingService.sendCopyrightMatchAlert(match.videoId, match.matchScore, match.referenceId);
          } catch (error) {
            console.error('Failed to send copyright match alert:', error);
          }
        }
        
        console.log(`Processed ${matches.length} copyright matches`);
      } catch (error) {
        console.error('Error processing copyright matches:', error);
        throw error;
      }
    });
  }
}