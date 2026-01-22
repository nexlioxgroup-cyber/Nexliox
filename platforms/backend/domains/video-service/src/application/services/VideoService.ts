import { Video } from '../../domain/models/Video';
import { TranscodingJob } from '../../domain/models/TranscodingJob';
import { VideoView } from '../../domain/models/VideoView';
import { VideoFingerprint } from '../../domain/models/VideoFingerprint';
import { CopyrightMatch } from '../../domain/models/CopyrightMatch';
import { CopyrightPolicy } from '../../domain/models/CopyrightPolicy';
import { CopyrightDispute } from '../../domain/models/CopyrightDispute';
import { ScheduledVideo } from '../../domain/models/ScheduledVideo';
import { CollaborativeVideo } from '../../domain/models/CollaborativeVideo';
import { SuperChat, Tip } from '../../domain/models/SuperChat';

export interface VideoService {
  // Video management
  createVideo(userId: string, title: string, description: string, originalUrl: string): Promise<Video>;
  getVideoById(id: string): Promise<Video>;
  getVideosByUserId(userId: string, limit: number, offset: number): Promise<Video[]>;
  updateVideo(id: string, updates: Partial<Video>): Promise<Video>;
  deleteVideo(id: string): Promise<void>;
  
  // Scheduled videos
  createScheduledVideo(userId: string, title: string, description: string, originalUrl: string, scheduledAt: Date, idempotencyToken: string): Promise<ScheduledVideo>;
  getScheduledVideoById(id: string): Promise<ScheduledVideo | null>;
  getScheduledVideosByUserId(userId: string, limit: number, offset: number): Promise<ScheduledVideo[]>;
  updateScheduledVideo(id: string, updates: Partial<ScheduledVideo>): Promise<ScheduledVideo>;
  deleteScheduledVideo(id: string): Promise<void>;
  cancelScheduledVideo(id: string): Promise<ScheduledVideo>;
  
  // Collaborative videos
  createCollaborativeVideo(userId: string, title: string, description: string, originalUrl: string, collaborators: Array<{ userId: string; role: string; contribution: string; credited: boolean }>): Promise<CollaborativeVideo>;
  getCollaborativeVideoById(id: string): Promise<CollaborativeVideo | null>;
  getCollaborativeVideosByUserId(userId: string, limit: number, offset: number): Promise<CollaborativeVideo[]>;
  getCollaborativeVideosByCollaboratorId(collaboratorId: string, limit: number, offset: number): Promise<CollaborativeVideo[]>;
  updateCollaborativeVideo(id: string, updates: Partial<CollaborativeVideo>): Promise<CollaborativeVideo>;
  deleteCollaborativeVideo(id: string): Promise<void>;
  addCollaboratorToVideo(videoId: string, collaborator: { userId: string; role: string; contribution: string; credited: boolean }): Promise<CollaborativeVideo>;
  removeCollaboratorFromVideo(videoId: string, userId: string): Promise<CollaborativeVideo>;
  updateCollaboratorInVideo(videoId: string, userId: string, updates: Partial<{ role: string; contribution: string; credited: boolean }>): Promise<CollaborativeVideo>;
  
  // Upload management
  initializeUpload(userId: string, filename: string, contentType: string, size?: number): Promise<string>;
  completeUpload(uploadId: string): Promise<{ videoId: string; status: string }>;
  
  // Video playback
  getVideoManifest(videoId: string, userRegion?: string): Promise<{ manifestUrl: string; expiresAt: Date }>;
  validateSignedToken(token: string, videoId: string): { isValid: boolean; isExpired: boolean };
  
  // Video processing
  requestCaptions(videoId: string): Promise<{ status: string }>;
  getCaptions(videoId: string): Promise<{ captions: string; language: string } | null>;
  getPlaylistPatterns(): Promise<{ patterns: Array<{ type: string; previewDuration: number }> }>;
  
  // View tracking
  trackView(videoId: string, userId: string, playbackPosition: number, viewportFraction: number, duration: number, ipAddress?: string, userAgent?: string): Promise<void>;
  getVideoMetrics(videoId: string): Promise<{ totalViews: number; creditedViews: number }>;
  
  // Fraud detection
  detectFraud(videoId: string): Promise<{ isFraudulent: boolean; reasons: string[] }>;
  
  // Content safety
  checkVideoContentSafety(videoId: string): Promise<{ isSafe: boolean; violations: string[]; action: 'allow' | 'review' | 'block' }>;
  
  // AI Content Analysis
  analyzeVideoContent(videoId: string): Promise<{ 
    objects: Array<{ name: string; confidence: number; boundingBox: any }>;
    scenes: Array<{ description: string; timestamp: number }>;
    activities: Array<{ name: string; confidence: number; timestamp: number }>;
    explicitContent: Array<{ label: string; confidence: number; timestamp: number }>;
  }>;
  generateVideoSummary(videoId: string): Promise<string>;
  generateSmartPreviews(videoId: string): Promise<Array<{ 
    start: number; 
    end: number; 
    description: string; 
    confidence: number 
  }>>;

  // Copyright management
  matchFingerprint(videoId: string): Promise<{ matches: CopyrightMatch[] }>;
  fileCopyrightDispute(matchId: string, filerUserId: string, reason: string, description?: string, evidenceUrls?: string[]): Promise<CopyrightDispute>;
  getCopyrightDispute(disputeId: string): Promise<CopyrightDispute | null>;
  getCopyrightDisputes(): Promise<CopyrightDispute[]>;
  getCopyrightDisputesByVideo(videoId: string): Promise<CopyrightDispute[]>;
  updateCopyrightDisputeStatus(disputeId: string, status: CopyrightDispute['status'], resolution?: string): Promise<CopyrightDispute>;
  resolveCopyrightDispute(disputeId: string, resolution: string): Promise<CopyrightDispute>;
  dismissCopyrightDispute(disputeId: string, reason: string): Promise<CopyrightDispute>;
  
  // DMCA Takedown
  fileDMCATakedown(videoId: string, filerUserId: string, reason: string, description?: string, evidenceUrls?: string[]): Promise<CopyrightDispute>;
  
  // Region-specific copyright policy enforcement
  enforceRegionSpecificCopyrightPolicy(videoId: string, userRegion: string): Promise<boolean>;
  
  // Geo-restrictions
  setVideoGeoRestrictions(videoId: string, allowedRegions: string[], blockedRegions: string[], whitelistMode: boolean): Promise<Video>;
  getVideoGeoRestrictions(videoId: string): Promise<{ allowedRegions?: string[]; blockedRegions?: string[]; whitelistMode?: boolean } | null>;
  removeVideoGeoRestrictions(videoId: string): Promise<void>;
  isVideoAccessibleFromRegion(videoId: string, userRegion: string): Promise<boolean>;
  
  // SuperChat and Tip functionality
  createSuperChat(superChat: Omit<SuperChat, 'id' | 'createdAt' | 'updatedAt'>): Promise<SuperChat>;
  getSuperChatById(id: string): Promise<SuperChat | null>;
  getSuperChatsByVideoId(videoId: string, limit: number, offset: number): Promise<SuperChat[]>;
  getSuperChatsByUserId(userId: string, limit: number, offset: number): Promise<SuperChat[]>;
  updateSuperChat(id: string, updates: Partial<Omit<SuperChat, 'id' | 'createdAt' | 'updatedAt'>>): Promise<SuperChat>;
  deleteSuperChat(id: string): Promise<void>;
  getTotalSuperChatAmountForVideo(videoId: string): Promise<number>;
  
  createTip(tip: Omit<Tip, 'id' | 'createdAt' | 'updatedAt'>): Promise<Tip>;
  getTipById(id: string): Promise<Tip | null>;
  getTipsByVideoId(videoId: string, limit: number, offset: number): Promise<Tip[]>;
  getTipsByFromUserId(fromUserId: string, limit: number, offset: number): Promise<Tip[]>;
  getTipsByToUserId(toUserId: string, limit: number, offset: number): Promise<Tip[]>;
  updateTip(id: string, updates: Partial<Omit<Tip, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Tip>;
  deleteTip(id: string): Promise<void>;
  getTotalTipAmountReceivedByUser(userId: string): Promise<number>;
  getTotalTipAmountSentByUser(userId: string): Promise<number>;
  
  // Dependency injection
  setRateLimitService(rateLimitService: any): void;
  setTUSServer(tusServer: any): void;
  setAIGatewayClient(aiGatewayClient: any): void;
  getAIGatewayClient(): any;
  setGeoRestrictionService(geoRestrictionService: any): void;
  setCopyrightDisputeRepository(copyrightDisputeRepository: any): void;
  setPaymentsService(paymentsService: any): void;
  setRedisCacheService(cacheService: any): void;
  setDRMService(drmService: any): void;
  
  // DRM functionality
  enableDRMForVideo(videoId: string): Promise<Video>;
  disableDRMForVideo(videoId: string): Promise<Video>;
  requestDRMLicense(videoId: string, userId: string, deviceId: string): Promise<{ licenseToken: string; expiresAt: Date }>;
  validateDRMLicense(licenseToken: string): Promise<boolean>;
  
  // Content expiry functionality
  setVideoExpiry(videoId: string, expiresAt: Date, autoDelete?: boolean): Promise<Video>;
  getVideoExpiry(videoId: string): Promise<Date | null>;
  checkVideoExpired(videoId: string): Promise<boolean>;
  processExpiredVideos(): Promise<void>;
  
  // View-once functionality
  enableViewOnceMode(videoId: string, allowedViewers?: string[]): Promise<Video>;
  isViewOnceModeEnabled(videoId: string): Promise<boolean>;
  hasVideoBeenViewed(videoId: string): Promise<boolean>;
  markVideoAsViewed(videoId: string): Promise<Video>;
  
  // Download permissions and watermarking
  setDownloadPermissions(videoId: string, allowDownloads: boolean, watermarkText?: string, watermarkEnabled?: boolean, allowedDownloaders?: string[]): Promise<Video>;
  canDownloadVideo(videoId: string, userId?: string): Promise<boolean>;
  getWatermarkText(videoId: string): Promise<string | null>;
  isWatermarkEnabled(videoId: string): Promise<boolean>;
  
  // Co-Watching Sessions
  createCoWatchingSession(videoId: string, userId: string, sessionOptions?: { maxParticipants?: number; duration?: number; }): Promise<string>;
  joinCoWatchingSession(sessionId: string, userId: string): Promise<boolean>;
  leaveCoWatchingSession(sessionId: string, userId: string): Promise<boolean>;
  getCoWatchingSession(sessionId: string): Promise<any | null>;
  
  // Skill-Swap functionality
  createSkillSwapSession(videoId: string, userId: string, skillName: string, sessionOptions?: { maxParticipants?: number; duration?: number; }): Promise<string>;
  joinSkillSwapSession(sessionId: string, userId: string): Promise<boolean>;
  leaveSkillSwapSession(sessionId: string, userId: string): Promise<boolean>;
  getSkillSwapSession(sessionId: string): Promise<any | null>;
}
