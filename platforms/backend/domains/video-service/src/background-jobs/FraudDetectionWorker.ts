import { VideoService } from '../application/services/VideoService';
import { VideoView } from '../domain/models/VideoView';
import { Video } from '../domain/models/Video';
import { VideoFingerprint } from '../domain/models/VideoFingerprint';
import { VideoFingerprintRepository } from '../domain/repositories/VideoFingerprintRepository';
import { VideoViewRepository } from '../domain/repositories/VideoViewRepository';
import { duplicateFingerprintsDetected, abnormalIPPatternsDetected, fraudulentViewsFlagged } from '../infrastructure/observability/metrics';
import { AlertingService } from '../infrastructure/alerting/AlertingService';
import { withSpan, addSpanAttributes } from '../infrastructure/observability/tracing';

export class FraudDetectionWorker {
  private readonly videoService: VideoService;
  private readonly videoFingerprintRepository: VideoFingerprintRepository;
  private readonly videoViewRepository: VideoViewRepository;
  private readonly alertingService: AlertingService;
  private detectionInterval: NodeJS.Timeout | null = null;
  private botHeartbeatInterval: NodeJS.Timeout | null = null;

  constructor(
    videoService: VideoService,
    videoFingerprintRepository: VideoFingerprintRepository,
    videoViewRepository: VideoViewRepository
  ) {
    this.videoService = videoService;
    this.videoFingerprintRepository = videoFingerprintRepository;
    this.videoViewRepository = videoViewRepository;
    this.alertingService = new AlertingService();
  }

  /**
   * Start detecting fraudulent view activity
   * @param intervalMs Detection interval in milliseconds (default: 600000ms = 10 minutes)
   */
  start(intervalMs: number = 600000): void {
    if (this.detectionInterval) {
      console.warn('Fraud Detection Worker is already running');
      return;
    }

    console.log(`Starting Fraud Detection Worker with interval ${intervalMs}ms`);
    
    this.detectionInterval = setInterval(async () => {
      try {
        await this.detectFraud();
      } catch (error) {
        console.error('Error detecting fraud', error);
      }
    }, intervalMs);

    // Start bot heartbeat simulation
    this.startBotHeartbeat();
  }

  /**
   * Stop detecting fraudulent view activity
   */
  stop(): void {
    if (this.detectionInterval) {
      clearInterval(this.detectionInterval);
      this.detectionInterval = null;
      console.log('Fraud Detection Worker stopped');
    }

    if (this.botHeartbeatInterval) {
      clearInterval(this.botHeartbeatInterval);
      this.botHeartbeatInterval = null;
      console.log('Bot Heartbeat simulation stopped');
    }
  }

  /**
   * Start bot heartbeat simulation
   */
  /**
   * Start bot heartbeat simulation
   */
  private startBotHeartbeat(): void {
    if (this.botHeartbeatInterval) {
      return;
    }

    // Simulate bot heartbeat every 30 seconds with more realistic patterns
    this.botHeartbeatInterval = setInterval(() => {
      console.debug('Bot heartbeat simulation');
      
      // In a real implementation, this would send actual heartbeat signals
      // to detect bot-like behavior patterns
      // This could include:
      // 1. Tracking request patterns
      // 2. Monitoring for fixed intervals
      // 3. Detecting automated behavior
      
      // For now, we'll just log that the heartbeat is running
      // In a production system, this would collect and analyze actual data
    }, 30000);
  }

  /**
   * Detect bot-like heartbeat patterns
   * @param groupedByUser Views grouped by user ID
   * @returns Array of users with bot-like heartbeat patterns
   */
  private detectBotHeartbeatPatterns(groupedByUser: Record<string, VideoView[]>): Array<{ userId: string; reason: string }> {
    const botPatterns: Array<{ userId: string; reason: string }> = [];
    
    // For each user, analyze their viewing patterns for bot-like heartbeat signatures
    for (const [userId, views] of Object.entries(groupedByUser)) {
      if (views.length < 10) continue; // Need sufficient data for analysis
      
      // Sort views by creation time
      const sortedViews = [...views].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      
      // Calculate time intervals between consecutive views
      const intervals: number[] = [];
      for (let i = 1; i < sortedViews.length; i++) {
        intervals.push(sortedViews[i].createdAt.getTime() - sortedViews[i-1].createdAt.getTime());
      }
      
      // Check for fixed interval patterns (bots often use fixed intervals)
      if (intervals.length > 5) {
        // Calculate mean and standard deviation of intervals
        const mean = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
        const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
        const stdDev = Math.sqrt(variance);
        
        // If standard deviation is very low compared to mean, it suggests fixed intervals
        if (stdDev < mean * 0.1) { // Less than 10% variation
          botPatterns.push({
            userId,
            reason: `Fixed interval pattern detected: mean=${Math.round(mean/1000)}s, stdDev=${Math.round(stdDev/1000)}s`
          });
        }
        
        // Check for common bot intervals (e.g., every 30s, 60s, 90s)
        const commonIntervals = [30000, 60000, 90000, 120000]; // 30s, 60s, 90s, 120s
        const intervalCounts: Record<number, number> = {};
        
        intervals.forEach(interval => {
          // Check if interval is close to a common bot interval (within 5 seconds)
          for (const commonInterval of commonIntervals) {
            if (Math.abs(interval - commonInterval) < 5000) {
              intervalCounts[commonInterval] = (intervalCounts[commonInterval] || 0) + 1;
              break;
            }
          }
        });
        
        // If more than 30% of intervals match common bot intervals, flag as suspicious
        const totalMatchingIntervals = Object.values(intervalCounts).reduce((sum, count) => sum + count, 0);
        if (totalMatchingIntervals > intervals.length * 0.3) {
          botPatterns.push({
            userId,
            reason: `Common bot intervals detected: ${totalMatchingIntervals}/${intervals.length} intervals match bot patterns`
          });
        }
      }
    }
    
    return botPatterns;
  }

  /**
   * Detect fraudulent view activity by analyzing fingerprints and IPs
   */
  private async detectFraud(): Promise<void> {
    return await withSpan('FraudDetectionWorker.detectFraud', async () => {
      console.debug('Detecting fraudulent view activity');
      
      try {
        // Get recent views (last 24 hours)
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
        
        // Detect duplicate fingerprints across different user IDs
        await this.detectDuplicateFingerprints(since);
        
        // Detect abnormal user patterns
        await this.detectAbnormalUsers(since);
        
        // Detect abnormal IP patterns
        await this.detectAbnormalIPs(since);
        
        // Detect bot-like behavior patterns
        await this.detectBotBehavior(since);
        
        // Apply AUTO_FLAG_FRAUD logic
        await this.applyAutoFlagFraud();
        
        console.debug('Fraud detection completed');
      } catch (error) {
        console.error('Error during fraud detection:', error);
        throw error;
      }
    });
  }

  /**
   * Detect duplicate fingerprints across different user IDs
   */
  private async detectDuplicateFingerprints(since: Date): Promise<void> {
    return await withSpan('FraudDetectionWorker.detectDuplicateFingerprints', async () => {
      addSpanAttributes({
        'since': since.toISOString()
      });
      
      console.debug('Detecting duplicate fingerprints across user IDs');
      
      try {
        // Get recent fingerprints from the database
        const recentFingerprints = await this.videoFingerprintRepository.findRecentFingerprints(since);
        
        if (recentFingerprints.length === 0) {
          console.debug('No recent fingerprints found for duplicate detection');
          return;
        }
        
        console.debug(`Found ${recentFingerprints.length} recent fingerprints for analysis`);
        
        // Group fingerprints by hash
        const fingerprintsByHash: Record<string, VideoFingerprint[]> = {};
        for (const fingerprint of recentFingerprints) {
          if (!fingerprintsByHash[fingerprint.fingerprintHash]) {
            fingerprintsByHash[fingerprint.fingerprintHash] = [];
          }
          fingerprintsByHash[fingerprint.fingerprintHash].push(fingerprint);
        }
        
        // Find duplicates (fingerprints that appear in multiple videos)
        const duplicates: { hash: string; fingerprints: VideoFingerprint[] }[] = [];
        for (const [hash, fingerprints] of Object.entries(fingerprintsByHash)) {
          // Only consider as duplicate if it appears in more than one video
          if (fingerprints.length > 1) {
            // Check if they're from different videos
            const uniqueVideoIds = new Set(fingerprints.map(f => f.videoId));
            if (uniqueVideoIds.size > 1) {
              duplicates.push({ hash, fingerprints });
            }
          }
        }
        
        if (duplicates.length > 0) {
          console.warn(`Found ${duplicates.length} duplicate fingerprints across different videos`);
          
          // Record metrics
          duplicateFingerprintsDetected.inc({ detection_type: 'cross_video' }, duplicates.length);
          
          // For each duplicate, flag the videos for review
          for (const duplicate of duplicates) {
            console.warn(`Duplicate fingerprint ${duplicate.hash} found in ${duplicate.fingerprints.length} videos:`, 
              duplicate.fingerprints.map(f => f.videoId));
            
            // In a real implementation, we would flag these videos for review
            // For now, we'll just log them
          }
        }
        
        console.debug('Duplicate fingerprint detection completed');
      } catch (error) {
        console.error('Error during duplicate fingerprint detection:', error);
        throw error;
      }
    });
  }

  /**
   * Detect abnormal IP patterns
   */
  private async detectAbnormalIPs(since: Date): Promise<void> {
    return await withSpan('FraudDetectionWorker.detectAbnormalIPs', async () => {
      addSpanAttributes({
        'since': since.toISOString()
      });
      
      console.debug('Detecting abnormal IP patterns');
      
      try {
        // Get recent views from the database
        const recentViews = await this.videoViewRepository.findRecentViews(since);
        
        if (recentViews.length === 0) {
          console.debug('No recent views found for abnormal IP detection');
          return;
        }
        
        console.debug(`Found ${recentViews.length} recent views for IP analysis`);
        
        // Group views by IP address
        const groupedByIP: Record<string, VideoView[]> = {};
        recentViews.forEach(view => {
          // Use ipAddress if available, otherwise use a placeholder
          const ip = view.ipAddress || 'unknown';
          if (!groupedByIP[ip]) {
            groupedByIP[ip] = [];
          }
          groupedByIP[ip].push(view);
        });
        
        // Find IPs with unusually high view counts (threshold: 200 views in 24 hours)
        const threshold = 200;
        const suspiciousIPs = Object.entries(groupedByIP)
          .filter(([ip, views]) => views.length > threshold)
          .map(([ip, views]) => ({ ip, viewCount: views.length }));
        
        if (suspiciousIPs.length > 0) {
          console.warn(`Found ${suspiciousIPs.length} IPs with abnormal view patterns`);
          
          // Record metrics
          abnormalIPPatternsDetected.inc({ pattern_type: 'high_view_count' }, suspiciousIPs.length);
          
          // In a real implementation, we would flag these IPs for review
          for (const ipEntry of suspiciousIPs) {
            console.warn(`IP ${ipEntry.ip} has ${ipEntry.viewCount} views in 24 hours`);
            // Flag for review
          }
        }
        
        // Detect IPs with suspicious geographic patterns
        const geoAnomalies = this.detectGeoAnomalies(groupedByIP);
        if (geoAnomalies.length > 0) {
          console.warn(`Found ${geoAnomalies.length} IPs with geographic anomalies`);
          abnormalIPPatternsDetected.inc({ pattern_type: 'geo_anomaly' }, geoAnomalies.length);
          
          for (const ipEntry of geoAnomalies) {
            console.warn(`IP ${ipEntry.ip} shows geographic anomalies`);
          }
        }
        
        console.debug('Abnormal IP detection completed');
      } catch (error) {
        console.error('Error during abnormal IP detection:', error);
        throw error;
      }
    });
  }

  /**
   * Detect bot-like behavior patterns
   */
  private async detectBotBehavior(since: Date): Promise<void> {
    return await withSpan('FraudDetectionWorker.detectBotBehavior', async () => {
      addSpanAttributes({
        'since': since.toISOString()
      });
      
      console.debug('Detecting bot-like behavior patterns');
      
      try {
        // Get recent views from the database
        const recentViews = await this.videoViewRepository.findRecentViews(since);
        
        if (recentViews.length === 0) {
          console.debug('No recent views found for bot behavior detection');
          return;
        }
        
        console.debug(`Found ${recentViews.length} recent views for bot behavior analysis`);
        
        // Group views by user ID
        const groupedByUser: Record<string, VideoView[]> = {};
        recentViews.forEach(view => {
          if (!groupedByUser[view.userId]) {
            groupedByUser[view.userId] = [];
          }
          groupedByUser[view.userId].push(view);
        });
        
        // Detect bot-like patterns
        const botPatterns = this.detectBotPatterns(groupedByUser);
        
        // Detect bot-like heartbeat patterns
        const botHeartbeatPatterns = this.detectBotHeartbeatPatterns(groupedByUser);
        if (botHeartbeatPatterns.length > 0) {
          botPatterns.push(...botHeartbeatPatterns);
        }
        
        if (botPatterns.length > 0) {
          console.warn(`Found ${botPatterns.length} users with bot-like behavior`);
          
          // Record metrics
          abnormalIPPatternsDetected.inc({ pattern_type: 'bot_behavior' }, botPatterns.length);
          
          // In a real implementation, we would flag these users for review
          for (const pattern of botPatterns) {
            console.warn(`User ${pattern.userId} shows bot-like behavior: ${pattern.reason}`);
            // Flag for review
          }
        }
        
        console.debug('Bot behavior detection completed');
      } catch (error) {
        console.error('Error during bot behavior detection:', error);
        throw error;
      }
    });
  }

  /**
   * Detect timing anomalies in user viewing patterns
   * @param groupedByUser Views grouped by user ID
   * @returns Array of users with timing anomalies
   */
  private detectTimingAnomalies(groupedByUser: Record<string, VideoView[]>): Array<{ userId: string; reason: string }> {
    const anomalies: Array<{ userId: string; reason: string }> = [];
    
    for (const [userId, views] of Object.entries(groupedByUser)) {
      // Sort views by creation time
      const sortedViews = [...views].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      
      // Check for rapid successive views (less than 1 second between views)
      let rapidSuccessions = 0;
      for (let i = 1; i < sortedViews.length; i++) {
        const timeDiff = sortedViews[i].createdAt.getTime() - sortedViews[i-1].createdAt.getTime();
        if (timeDiff < 1000) { // Less than 1 second
          rapidSuccessions++;
        }
      }
      
      // If more than 10% of views are rapid successions, flag as anomaly
      if (rapidSuccessions > sortedViews.length * 0.1) {
        anomalies.push({
          userId,
          reason: `Rapid successive views: ${rapidSuccessions}/${sortedViews.length}`
        });
      }
      
      // Check for fixed interval patterns (e.g., every 30 seconds)
      if (sortedViews.length > 5) {
        const intervals: number[] = [];
        for (let i = 1; i < sortedViews.length; i++) {
          intervals.push(sortedViews[i].createdAt.getTime() - sortedViews[i-1].createdAt.getTime());
        }
        
        // Check if intervals are too consistent (standard deviation < 5% of mean)
        const mean = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
        const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
        const stdDev = Math.sqrt(variance);
        
        if (stdDev < mean * 0.05) {
          anomalies.push({
            userId,
            reason: `Fixed interval pattern detected`
          });
        }
      }
    }
    
    return anomalies;
  }

  /**
   * Detect geographic anomalies in IP patterns
   * @param groupedByIP Views grouped by IP address
   * @returns Array of IPs with geographic anomalies
   */
  private detectGeoAnomalies(groupedByIP: Record<string, VideoView[]>): Array<{ ip: string; reason: string }> {
    const anomalies: Array<{ ip: string; reason: string }> = [];
    
    // In a real implementation, this would involve actual geographic analysis
    // For now, we'll use a simplified mock implementation
    
    for (const [ip, views] of Object.entries(groupedByIP)) {
      // Check for impossible travel patterns (e.g., views from distant locations in short time)
      // This is a simplified check - in reality, this would use actual geo-IP data
      
      // If we have many views from the same IP but no geographic data, flag for review
      if (views.length > 50 && views.some(view => !view.ipAddress)) {
        anomalies.push({
          ip,
          reason: `High volume with missing geo data`
        });
      }
    }
    
    return anomalies;
  }

  /**
   * Detect bot-like patterns in user behavior
   * @param groupedByUser Views grouped by user ID
   * @returns Array of users with bot-like patterns
   */
  private detectBotPatterns(groupedByUser: Record<string, VideoView[]>): Array<{ userId: string; reason: string }> {
    const botPatterns: Array<{ userId: string; reason: string }> = [];
    
    for (const [userId, views] of Object.entries(groupedByUser)) {
      // Check for repetitive viewing patterns
      const uniqueVideos = new Set(views.map(view => view.videoId));
      
      // If user views the same video repeatedly (more than 50% of views)
      const videoCounts: Record<string, number> = {};
      views.forEach(view => {
        videoCounts[view.videoId] = (videoCounts[view.videoId] || 0) + 1;
      });
      
      const maxVideoCount = Math.max(...Object.values(videoCounts));
      if (maxVideoCount > views.length * 0.5) {
        botPatterns.push({
          userId,
          reason: `Repetitive viewing of same video: ${maxVideoCount}/${views.length}`
        });
      }
      
      // Check for uniform viewport fractions (bots often use fixed values)
      const viewportFractions = views.map(view => view.viewportFraction);
      const uniqueFractions = new Set(viewportFractions);
      
      // If less than 5 unique viewport fractions in a large dataset, flag as suspicious
      if (views.length > 20 && uniqueFractions.size < 5) {
        botPatterns.push({
          userId,
          reason: `Uniform viewport fractions: ${uniqueFractions.size} unique values in ${views.length} views`
        });
      }
      
      // Check for uniform playback positions (bots often use fixed values)
      const playbackPositions = views.map(view => view.playbackPosition);
      const positionRanges: Record<string, number> = {};
      
      // Group positions into ranges (0-10s, 10-20s, etc.)
      playbackPositions.forEach(pos => {
        const range = Math.floor(pos / 10) * 10;
        const rangeKey = `${range}-${range + 10}`;
        positionRanges[rangeKey] = (positionRanges[rangeKey] || 0) + 1;
      });
      
      // If less than 3 unique ranges in a large dataset, flag as suspicious
      if (views.length > 20 && Object.keys(positionRanges).length < 3) {
        botPatterns.push({
          userId,
          reason: `Uniform playback positions: ${Object.keys(positionRanges).length} ranges in ${views.length} views`
        });
      }
    }
    
    return botPatterns;
  }

  /**
   * Detect abnormal user patterns
   */
  private async detectAbnormalUsers(since: Date): Promise<void> {
    return await withSpan('FraudDetectionWorker.detectAbnormalUsers', async () => {
      addSpanAttributes({
        'since': since.toISOString()
      });
      
      console.debug('Detecting abnormal user patterns');
      
      try {
        // Get recent views from the database
        const recentViews = await this.videoViewRepository.findRecentViews(since);
        
        if (recentViews.length === 0) {
          console.debug('No recent views found for abnormal user detection');
          return;
        }
        
        console.debug(`Found ${recentViews.length} recent views for analysis`);
        
        // Group views by user ID
        const groupedByUser: Record<string, VideoView[]> = {};
        recentViews.forEach(view => {
          if (!groupedByUser[view.userId]) {
            groupedByUser[view.userId] = [];
          }
          groupedByUser[view.userId].push(view);
        });
        
        // Find users with unusually high view counts (threshold: 100 views in 24 hours)
        const threshold = 100;
        const suspiciousUsers = Object.entries(groupedByUser)
          .filter(([userId, views]) => views.length > threshold)
          .map(([userId, views]) => ({ userId, viewCount: views.length }));
        
        // Also detect users with suspicious timing patterns
        const timingAnomalies = this.detectTimingAnomalies(groupedByUser);
        if (timingAnomalies.length > 0) {
          console.warn(`Found ${timingAnomalies.length} users with timing anomalies`);
          // Convert timing anomalies to the expected format
          const timingAnomalyUsers = timingAnomalies.map(anomaly => ({
            userId: anomaly.userId,
            viewCount: groupedByUser[anomaly.userId]?.length || 0
          }));
          suspiciousUsers.push(...timingAnomalyUsers);
        }
        
        if (suspiciousUsers.length > 0) {
          console.warn(`Found ${suspiciousUsers.length} users with abnormal view patterns`);
          
          // Record metrics
          abnormalIPPatternsDetected.inc({ pattern_type: 'high_view_count' }, suspiciousUsers.length);
          
          // In a real implementation, we would flag these users for review
          for (const user of suspiciousUsers) {
            console.warn(`User ${user.userId} has ${user.viewCount} views in 24 hours`);
            // Flag for review
          }
        }
        
        console.debug('Abnormal user detection completed');
      } catch (error) {
        console.error('Error during abnormal user detection:', error);
        throw error;
      }
    });
  }

  /**
   * Apply AUTO_FLAG_FRAUD logic
   */
  private async applyAutoFlagFraud(): Promise<void> {
    return await withSpan('FraudDetectionWorker.applyAutoFlagFraud', async () => {
      console.debug('Applying AUTO_FLAG_FRAUD logic');
      
      try {
        // Apply fraud detection rules based on:
        //    - Duplicate fingerprints
        //    - Abnormal user patterns
        //    - View timing anomalies
        //    - Bot-like behavior patterns
        
        // In a real implementation, this would use actual fraud detection algorithms
        // For now, we'll implement a more realistic fraud detection logic
        
        // Get recent views for fraud analysis
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const recentViews = await this.videoViewRepository.findRecentViews(since);
        
        if (recentViews.length === 0) {
          console.debug('No recent views for fraud analysis');
          return;
        }
        
        // Calculate fraud scores for each video based on multiple factors
        const fraudScores: Record<string, number> = {};
        
        // Group views by video ID
        const groupedByVideo: Record<string, VideoView[]> = {};
        recentViews.forEach(view => {
          if (!groupedByVideo[view.videoId]) {
            groupedByVideo[view.videoId] = [];
          }
          groupedByVideo[view.videoId].push(view);
        });
        
        // Calculate fraud scores for each video
        for (const [videoId, views] of Object.entries(groupedByVideo)) {
          let score = 0;
          
          // Factor 1: Duplicate fingerprints (weight: 0.3)
          const fingerprintGroups: Record<string, VideoView[]> = {};
          views.forEach(view => {
            // In a real implementation, we would have actual fingerprint data
            // For now, we'll use a placeholder
            const fingerprint = 'placeholder';
            if (!fingerprintGroups[fingerprint]) {
              fingerprintGroups[fingerprint] = [];
            }
            fingerprintGroups[fingerprint].push(view);
          });
          
          const duplicateFingerprints = Object.values(fingerprintGroups).filter(group => group.length > 1);
          if (duplicateFingerprints.length > 0) {
            score += 0.3 * Math.min(duplicateFingerprints.length / 10, 1); // Cap at 0.3
          }
          
          // Factor 2: Abnormal view patterns (weight: 0.25)
          const userGroups: Record<string, VideoView[]> = {};
          views.forEach(view => {
            if (!userGroups[view.userId]) {
              userGroups[view.userId] = [];
            }
            userGroups[view.userId].push(view);
          });
          
          const highVolumeUsers = Object.values(userGroups).filter(group => group.length > 50);
          if (highVolumeUsers.length > 0) {
            score += 0.25 * Math.min(highVolumeUsers.length / 10, 1); // Cap at 0.25
          }
          
          // Factor 3: Suspicious IP patterns (weight: 0.25)
          const ipGroups: Record<string, VideoView[]> = {};
          views.forEach(view => {
            const ip = view.ipAddress || 'unknown';
            if (!ipGroups[ip]) {
              ipGroups[ip] = [];
            }
            ipGroups[ip].push(view);
          });
          
          const highVolumeIPs = Object.values(ipGroups).filter(group => group.length > 50);
          if (highVolumeIPs.length > 0) {
            score += 0.25 * Math.min(highVolumeIPs.length / 10, 1); // Cap at 0.25
          }
          
          // Factor 4: Timing anomalies (weight: 0.2)
          const timingAnomalies = this.detectTimingAnomalies(userGroups);
          if (timingAnomalies.length > 0) {
            score += 0.2 * Math.min(timingAnomalies.length / 10, 1); // Cap at 0.2
          }
          
          fraudScores[videoId] = Math.min(score, 1.0); // Cap at 1.0
        }
        
        // Fraud score threshold
        const fraudScoreThreshold = 0.5;
        
        // Flag videos that exceed the fraud score threshold
        const flaggedVideos = Object.entries(fraudScores)
          .filter(([videoId, score]) => score > fraudScoreThreshold)
          .map(([videoId, score]) => ({ videoId, score }));
        
        if (flaggedVideos.length > 0) {
          console.warn(`AUTO_FLAG_FRAUD: Flagged ${flaggedVideos.length} videos for fraud`);
          
          // Record metrics
          fraudulentViewsFlagged.inc({ fraud_type: 'auto_flag' }, flaggedVideos.length);
          
          // Send alerts for fraud detection in parallel for better performance
          const alertPromises = flaggedVideos.map(async (video) => {
            console.warn(`Flagged video ${video.videoId} with fraud score ${video.score.toFixed(2)}`);
            
            try {
              // Get the video to get the uploader's user ID
              const videoObj = await this.videoService.getVideoById(video.videoId);
              const userId = videoObj.userId;
              await this.alertingService.sendFraudDetectionAlert(video.videoId, [`High fraud score: ${video.score.toFixed(2)}`], userId);
            } catch (error) {
              console.error('Failed to send fraud detection alert:', error);
            }
            
            // In a real implementation, we would apply fraud actions such as:
            // 1. Flag the video for review
            // 2. Block the video temporarily
            // 3. Notify moderators
            // 4. Freeze the uploader's account
          });
          
          // Process alerts in parallel for better performance
          await Promise.allSettled(alertPromises);
        }
        
        console.debug('AUTO_FLAG_FRAUD logic applied');
      } catch (error) {
        console.error('Error applying AUTO_FLAG_FRAUD logic:', error);
        throw error;
      }
    });
  }
}
