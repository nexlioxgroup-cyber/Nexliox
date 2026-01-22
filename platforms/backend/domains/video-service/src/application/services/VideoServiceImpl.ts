import { v4 as uuidv4 } from 'uuid';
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
import { VideoRepository } from '../../domain/repositories/VideoRepository';
import { TranscodingJobRepository } from '../../domain/repositories/TranscodingJobRepository';
import { VideoViewRepository } from '../../domain/repositories/VideoViewRepository';
import { VideoFingerprintRepository } from '../../domain/repositories/VideoFingerprintRepository';
import { CopyrightMatchRepository } from '../../domain/repositories/CopyrightMatchRepository';
import { CopyrightPolicyRepository } from '../../domain/repositories/CopyrightPolicyRepository';
import { CopyrightDisputeRepository } from '../../domain/repositories/CopyrightDisputeRepository';
import { ScheduledVideoRepository } from '../../domain/repositories/ScheduledVideoRepository';
import { CollaborativeVideoRepository } from '../../domain/repositories/CollaborativeVideoRepository';
import { SuperChatRepository } from '../../domain/repositories/SuperChatRepository';
import { TipRepository } from '../../domain/repositories/TipRepository';
import { AppError, ValidationError, NotFoundError, BusinessLogicError } from '../../presentation/middleware/ErrorHandlingMiddleware';
import { Logger } from '../../infrastructure/logging/Logger';

// Constants for business logic
const SHORT_THRESHOLD_SECONDS = 60; // Videos shorter than this are considered short videos
const INCOMPLETE_UPLOAD_TTL_HOURS = 24; // Time to keep incomplete uploads
const VIEWPORT_FRACTION_THRESHOLD = 0.5; // Minimum viewport fraction to count a view
const PLAYBACK_POSITION_THRESHOLD = 0.7; // Minimum playback position to count a view
const AUTO_FLAG_FRAUD_THRESHOLD = 5; // Number of similar views to auto-flag as fraud

export class VideoServiceImpl {
  private alertingService: any = null;
  private tusServer: any = null;
  private rateLimitService: any = null;
  private aiGatewayClient: any = null;
  private geoRestrictionService: any = null;
  private copyrightDisputeRepository: CopyrightDisputeRepository | null = null;
  private paymentsService: any = null;
  private cacheService: any = null;
  private drmService: any = null;

  constructor(
    private videoRepository: VideoRepository,
    private transcodingJobRepository: TranscodingJobRepository,
    private videoViewRepository: VideoViewRepository,
    private videoFingerprintRepository: VideoFingerprintRepository,
    private copyrightMatchRepository: CopyrightMatchRepository,
    private copyrightPolicyRepository: CopyrightPolicyRepository,
    private scheduledVideoRepository: ScheduledVideoRepository,
    private collaborativeVideoRepository: CollaborativeVideoRepository,
    private superChatRepository: SuperChatRepository,
    private tipRepository: TipRepository
  ) {}

  // Dependency injection methods
  setAlertingService(alertingService: any) {
    this.alertingService = alertingService;
  }

  setTUSServer(tusServer: any) {
    this.tusServer = tusServer;
  }

  setRateLimitService(rateLimitService: any) {
    this.rateLimitService = rateLimitService;
  }

  setAIGatewayClient(aiGatewayClient: any) {
    this.aiGatewayClient = aiGatewayClient;
  }

  getAIGatewayClient() {
    return this.aiGatewayClient;
  }

  setGeoRestrictionService(geoRestrictionService: any) {
    this.geoRestrictionService = geoRestrictionService;
  }

  setCopyrightDisputeRepository(copyrightDisputeRepository: CopyrightDisputeRepository) {
    this.copyrightDisputeRepository = copyrightDisputeRepository;
  }

  setPaymentsService(paymentsService: any) {
    this.paymentsService = paymentsService;
  }

  setCacheService(cacheService: any) {
    this.cacheService = cacheService;
  }

  setDRMService(drmService: any) {
    this.drmService = drmService;
  }

  setRedisCacheService(cacheService: any) {
    this.cacheService = cacheService;
  }

  // Video management
  async createVideo(userId: string, title: string, description: string, originalUrl: string): Promise<Video> {
    // Validate inputs
    if (!userId || !title || !originalUrl) {
      throw new ValidationError('User ID, title, and original URL are required');
    }

    if (title.length > 255) {
      throw new ValidationError('Title must be 255 characters or less');
    }

    // Create video object
    const video: Video = {
      id: uuidv4(),
      userId,
      title,
      description: description || '',
      duration: 0, // Will be updated after processing
      storageRefs: {
        original: originalUrl,
        transcoded: {},
        thumbnail: ''
      },
      captionsRef: '',
      viewCounts: {
        total: 0,
        credited: 0
      },
      status: 'processing',
      visibility: 'public',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    try {
      const createdVideo = await this.videoRepository.create(video);
      
      // Log the creation
      Logger.info('Video created', { videoId: createdVideo.id, userId });
      
      // Trigger transcoding
      await this.triggerTranscoding(createdVideo.id);
      
      return createdVideo;
    } catch (error) {
      Logger.error('Error creating video', new Error(), { userId, title });
      throw new AppError('Failed to create video', 'VIDEO_CREATE_ERROR', 500);
    }
  }

  async getVideoById(id: string): Promise<Video> {
    if (!id) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(id);
      if (!video) {
        throw new NotFoundError('Video not found');
      }
      return video;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error fetching video', new Error(), { videoId: id });
      throw new AppError('Failed to fetch video', 'VIDEO_FETCH_ERROR', 500);
    }
  }

  async getVideosByUserId(userId: string, limit: number, offset: number): Promise<Video[]> {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.videoRepository.findByUserId(userId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching videos by user ID', new Error(), { userId });
      throw new AppError('Failed to fetch videos', 'VIDEOS_FETCH_ERROR', 500);
    }
  }

  async updateVideo(id: string, updates: Partial<Video>): Promise<Video> {
    if (!id) {
      throw new ValidationError('Video ID is required');
    }

    // Validate updates
    if (updates.title && updates.title.length > 255) {
      throw new ValidationError('Title must be 255 characters or less');
    }

    try {
      const video = await this.videoRepository.findById(id);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Update timestamps
      updates.updatedAt = new Date();

      const updatedVideo = await this.videoRepository.update(id, updates);
      
      // Log the update
      Logger.info('Video updated', { videoId: id });
      
      return updatedVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error updating video', new Error(), { videoId: id });
      throw new AppError('Failed to update video', 'VIDEO_UPDATE_ERROR', 500);
    }
  }

  async deleteVideo(id: string): Promise<void> {
    if (!id) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(id);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      await this.videoRepository.delete(id);
      
      // Log the deletion
      Logger.info('Video deleted', { videoId: id });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error deleting video', new Error(), { videoId: id });
      throw new AppError('Failed to delete video', 'VIDEO_DELETE_ERROR', 500);
    }
  }

  // Scheduled videos
  async createScheduledVideo(userId: string, title: string, description: string, originalUrl: string, scheduledAt: Date, idempotencyToken: string): Promise<ScheduledVideo> {
    // Validate inputs
    if (!userId || !title || !originalUrl || !scheduledAt || !idempotencyToken) {
      throw new ValidationError('User ID, title, original URL, scheduled time, and idempotency token are required');
    }

    if (title.length > 255) {
      throw new ValidationError('Title must be 255 characters or less');
    }

    if (scheduledAt <= new Date()) {
      throw new ValidationError('Scheduled time must be in the future');
    }

    // Check if scheduled video with this idempotency token already exists
    try {
      const existing = await this.scheduledVideoRepository.findByIdempotencyToken(idempotencyToken);
      if (existing) {
        return existing;
      }
    } catch (error) {
      // Continue if not found
    }

    // Create scheduled video object
    const scheduledVideo: Omit<ScheduledVideo, 'id'> = {
      userId,
      title,
      description: description || '',
      duration: 0,
      storageRefs: {
        original: '',
        transcoded: {},
        thumbnail: ''
      },
      captionsRef: '',
      viewCounts: {
        total: 0,
        credited: 0
      },
      visibility: 'public',
      scheduledAt,
      idempotencyToken,
      status: 'scheduled',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    try {
      const createdScheduledVideo = await this.scheduledVideoRepository.create(scheduledVideo);
      
      // Log the creation
      Logger.info('Scheduled video created', { scheduledVideoId: createdScheduledVideo.id, userId });
      
      return createdScheduledVideo;
    } catch (error) {
      Logger.error('Error creating scheduled video', error as Error, { userId, title });
      throw new AppError('Failed to create scheduled video', 'SCHEDULED_VIDEO_CREATE_ERROR', 500);
    }
  }

  async getScheduledVideoById(id: string): Promise<ScheduledVideo | null> {
    if (!id) {
      throw new ValidationError('Scheduled video ID is required');
    }

    try {
      return await this.scheduledVideoRepository.findById(id);
    } catch (error) {
      Logger.error('Error fetching scheduled video', error as Error, { scheduledVideoId: id });
      throw new AppError('Failed to fetch scheduled video', 'SCHEDULED_VIDEO_FETCH_ERROR', 500);
    }
  }

  async getScheduledVideosByUserId(userId: string, limit: number, offset: number): Promise<ScheduledVideo[]> {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.scheduledVideoRepository.findByUserId(userId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching scheduled videos by user ID', error as Error, { userId });
      throw new AppError('Failed to fetch scheduled videos', 'SCHEDULED_VIDEOS_FETCH_ERROR', 500);
    }
  }

  async updateScheduledVideo(id: string, updates: Partial<ScheduledVideo>): Promise<ScheduledVideo> {
    if (!id) {
      throw new ValidationError('Scheduled video ID is required');
    }

    // Validate updates
    if (updates.title && updates.title.length > 255) {
      throw new ValidationError('Title must be 255 characters or less');
    }

    if (updates.scheduledAt && updates.scheduledAt <= new Date()) {
      throw new ValidationError('Scheduled time must be in the future');
    }

    try {
      const scheduledVideo = await this.scheduledVideoRepository.findById(id);
      if (!scheduledVideo) {
        throw new NotFoundError('Scheduled video not found');
      }

      // Update timestamps
      updates.updatedAt = new Date();

      const updatedScheduledVideo = await this.scheduledVideoRepository.update(id, updates);
      
      // Log the update
      Logger.info('Scheduled video updated', { scheduledVideoId: id });
      
      return updatedScheduledVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error updating scheduled video', error as Error, { scheduledVideoId: id });
      throw new AppError('Failed to update scheduled video', 'SCHEDULED_VIDEO_UPDATE_ERROR', 500);
    }
  }

  async deleteScheduledVideo(id: string): Promise<void> {
    if (!id) {
      throw new ValidationError('Scheduled video ID is required');
    }

    try {
      const scheduledVideo = await this.scheduledVideoRepository.findById(id);
      if (!scheduledVideo) {
        throw new NotFoundError('Scheduled video not found');
      }

      await this.scheduledVideoRepository.delete(id);
      
      // Log the deletion
      Logger.info('Scheduled video deleted', { scheduledVideoId: id });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error deleting scheduled video', error as Error, { scheduledVideoId: id });
      throw new AppError('Failed to delete scheduled video', 'SCHEDULED_VIDEO_DELETE_ERROR', 500);
    }
  }

  async cancelScheduledVideo(id: string): Promise<ScheduledVideo> {
    if (!id) {
      throw new ValidationError('Scheduled video ID is required');
    }

    try {
      const scheduledVideo = await this.scheduledVideoRepository.findById(id);
      if (!scheduledVideo) {
        throw new NotFoundError('Scheduled video not found');
      }

      const updatedScheduledVideo = await this.scheduledVideoRepository.update(id, {
        status: 'cancelled',
        updatedAt: new Date()
      });
      
      // Log the cancellation
      Logger.info('Scheduled video cancelled', { scheduledVideoId: id });
      
      return updatedScheduledVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error cancelling scheduled video', error as Error, { scheduledVideoId: id });
      throw new AppError('Failed to cancel scheduled video', 'SCHEDULED_VIDEO_CANCEL_ERROR', 500);
    }
  }

  // Collaborative videos
  async createCollaborativeVideo(userId: string, title: string, description: string, originalUrl: string, collaborators: Array<{ userId: string; role: string; contribution: string; credited: boolean }>): Promise<CollaborativeVideo> {
    // Validate inputs
    if (!userId || !title || !originalUrl || !collaborators || collaborators.length === 0) {
      throw new ValidationError('User ID, title, original URL, and collaborators are required');
    }

    if (title.length > 255) {
      throw new ValidationError('Title must be 255 characters or less');
    }

    // Validate collaborators
    for (const collaborator of collaborators) {
      if (!collaborator.userId || !collaborator.role) {
        throw new ValidationError('Each collaborator must have a user ID and role');
      }
    }

    // Create collaborative video object
    const collaborativeVideo: Omit<CollaborativeVideo, 'id'> = {
      userId,
      title,
      description: description || '',
      duration: 0,
      storageRefs: {
        original: originalUrl,
        transcoded: {},
        thumbnail: ''
      },
      captionsRef: '',
      viewCounts: {
        total: 0,
        credited: 0
      },
      visibility: 'public',
      collaborators: collaborators as Array<{
        userId: string;
        role: 'creator' | 'contributor' | 'editor';
        contribution: string;
        credited: boolean;
      }>,
      allowCollaboration: true,
      collaborationRequests: [],
      status: 'processing',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    try {
      const createdCollaborativeVideo = await this.collaborativeVideoRepository.create(collaborativeVideo as any);
      
      // Log the creation
      Logger.info('Collaborative video created', { collaborativeVideoId: createdCollaborativeVideo.id, userId });
      
      // Trigger transcoding
      await this.triggerTranscoding(createdCollaborativeVideo.id);
      
      return createdCollaborativeVideo;
    } catch (error) {
      Logger.error('Error creating collaborative video', error as Error, { userId, title });
      throw new AppError('Failed to create collaborative video', 'COLLABORATIVE_VIDEO_CREATE_ERROR', 500);
    }
  }

  async getCollaborativeVideoById(id: string): Promise<CollaborativeVideo | null> {
    if (!id) {
      throw new ValidationError('Collaborative video ID is required');
    }

    try {
      return await this.collaborativeVideoRepository.findById(id);
    } catch (error) {
      Logger.error('Error fetching collaborative video', error as Error, { collaborativeVideoId: id });
      throw new AppError('Failed to fetch collaborative video', 'COLLABORATIVE_VIDEO_FETCH_ERROR', 500);
    }
  }

  async getCollaborativeVideosByUserId(userId: string, limit: number, offset: number): Promise<CollaborativeVideo[]> {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.collaborativeVideoRepository.findByUserId(userId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching collaborative videos by user ID', error as Error, { userId });
      throw new AppError('Failed to fetch collaborative videos', 'COLLABORATIVE_VIDEOS_FETCH_ERROR', 500);
    }
  }

  async getCollaborativeVideosByCollaboratorId(collaboratorId: string, limit: number, offset: number): Promise<CollaborativeVideo[]> {
    if (!collaboratorId) {
      throw new ValidationError('Collaborator ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.collaborativeVideoRepository.findByCollaboratorId(collaboratorId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching collaborative videos by collaborator ID', error as Error, { collaboratorId });
      throw new AppError('Failed to fetch collaborative videos', 'COLLABORATIVE_VIDEOS_FETCH_ERROR', 500);
    }
  }

  async updateCollaborativeVideo(id: string, updates: Partial<CollaborativeVideo>): Promise<CollaborativeVideo> {
    if (!id) {
      throw new ValidationError('Collaborative video ID is required');
    }

    // Validate updates
    if (updates.title && updates.title.length > 255) {
      throw new ValidationError('Title must be 255 characters or less');
    }

    try {
      const collaborativeVideo = await this.collaborativeVideoRepository.findById(id);
      if (!collaborativeVideo) {
        throw new NotFoundError('Collaborative video not found');
      }

      // Update timestamps
      updates.updatedAt = new Date();

      const updatedCollaborativeVideo = await this.collaborativeVideoRepository.update(id, updates);
      
      // Log the update
      Logger.info('Collaborative video updated', { collaborativeVideoId: id });
      
      return updatedCollaborativeVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error updating collaborative video', error as Error, { collaborativeVideoId: id });
      throw new AppError('Failed to update collaborative video', 'COLLABORATIVE_VIDEO_UPDATE_ERROR', 500);
    }
  }

  async deleteCollaborativeVideo(id: string): Promise<void> {
    if (!id) {
      throw new ValidationError('Collaborative video ID is required');
    }

    try {
      const collaborativeVideo = await this.collaborativeVideoRepository.findById(id);
      if (!collaborativeVideo) {
        throw new NotFoundError('Collaborative video not found');
      }

      await this.collaborativeVideoRepository.delete(id);
      
      // Log the deletion
      Logger.info('Collaborative video deleted', { collaborativeVideoId: id });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error deleting collaborative video', error as Error, { collaborativeVideoId: id });
      throw new AppError('Failed to delete collaborative video', 'COLLABORATIVE_VIDEO_DELETE_ERROR', 500);
    }
  }

  async addCollaboratorToVideo(videoId: string, collaborator: { userId: string; role: string; contribution: string; credited: boolean }): Promise<CollaborativeVideo> {
    if (!videoId || !collaborator.userId || !collaborator.role) {
      throw new ValidationError('Video ID, collaborator user ID, and role are required');
    }

    try {
      const collaborativeVideo = await this.collaborativeVideoRepository.findById(videoId);
      if (!collaborativeVideo) {
        throw new NotFoundError('Collaborative video not found');
      }

      // Check if collaborator already exists
      const existingIndex = collaborativeVideo.collaborators.findIndex(c => c.userId === collaborator.userId);
      if (existingIndex !== -1) {
        throw new BusinessLogicError('Collaborator already exists');
      }

      collaborativeVideo.collaborators.push({
        userId: collaborator.userId,
        role: collaborator.role as 'creator' | 'contributor' | 'editor',
        contribution: collaborator.contribution,
        credited: collaborator.credited
      });

      const updatedCollaborativeVideo = await this.collaborativeVideoRepository.update(videoId, {
        collaborators: collaborativeVideo.collaborators,
        updatedAt: new Date()
      });
      
      // Log the addition
      Logger.info('Collaborator added to video', { videoId, collaboratorUserId: collaborator.userId });
      
      return updatedCollaborativeVideo;
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BusinessLogicError) {
        throw error;
      }
      Logger.error('Error adding collaborator to video', error as Error, { videoId, collaboratorUserId: collaborator.userId });
      throw new AppError('Failed to add collaborator to video', 'COLLABORATOR_ADD_ERROR', 500);
    }
  }

  async removeCollaboratorFromVideo(videoId: string, userId: string): Promise<CollaborativeVideo> {
    if (!videoId || !userId) {
      throw new ValidationError('Video ID and user ID are required');
    }

    try {
      const collaborativeVideo = await this.collaborativeVideoRepository.findById(videoId);
      if (!collaborativeVideo) {
        throw new NotFoundError('Collaborative video not found');
      }

      // Check if collaborator exists
      const existingIndex = collaborativeVideo.collaborators.findIndex(c => c.userId === userId);
      if (existingIndex === -1) {
        throw new BusinessLogicError('Collaborator not found');
      }

      collaborativeVideo.collaborators.splice(existingIndex, 1);

      const updatedCollaborativeVideo = await this.collaborativeVideoRepository.update(videoId, {
        collaborators: collaborativeVideo.collaborators,
        updatedAt: new Date()
      });
      
      // Log the removal
      Logger.info('Collaborator removed from video', { videoId, collaboratorUserId: userId });
      
      return updatedCollaborativeVideo;
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BusinessLogicError) {
        throw error;
      }
      Logger.error('Error removing collaborator from video', error as Error, { videoId, collaboratorUserId: userId });
      throw new AppError('Failed to remove collaborator from video', 'COLLABORATOR_REMOVE_ERROR', 500);
    }
  }

  async updateCollaboratorInVideo(videoId: string, userId: string, updates: Partial<{ role: string; contribution: string; credited: boolean }>): Promise<CollaborativeVideo> {
    if (!videoId || !userId) {
      throw new ValidationError('Video ID and user ID are required');
    }

    try {
      const collaborativeVideo = await this.collaborativeVideoRepository.findById(videoId);
      if (!collaborativeVideo) {
        throw new NotFoundError('Collaborative video not found');
      }

      // Find the collaborator
      const existingIndex = collaborativeVideo.collaborators.findIndex(c => c.userId === userId);
      if (existingIndex === -1) {
        throw new BusinessLogicError('Collaborator not found');
      }

      // Update the collaborator
      const updatedCollaborator = {
        ...collaborativeVideo.collaborators[existingIndex],
        ...updates
      };
      
      // Type assertion to ensure role is valid
      if (updates.role && !['creator', 'contributor', 'editor'].includes(updates.role)) {
        throw new ValidationError('Invalid role');
      }
      
      collaborativeVideo.collaborators[existingIndex] = updatedCollaborator as {
        userId: string;
        role: 'creator' | 'contributor' | 'editor';
        contribution: string;
        credited: boolean;
      };

      const updatedCollaborativeVideo = await this.collaborativeVideoRepository.update(videoId, {
        collaborators: collaborativeVideo.collaborators,
        updatedAt: new Date()
      });
      
      // Log the update
      Logger.info('Collaborator updated in video', { videoId, collaboratorUserId: userId });
      
      return updatedCollaborativeVideo;
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BusinessLogicError) {
        throw error;
      }
      Logger.error('Error updating collaborator in video', error as Error, { videoId, collaboratorUserId: userId });
      throw new AppError('Failed to update collaborator in video', 'COLLABORATOR_UPDATE_ERROR', 500);
    }
  }

  // Upload management
  async initializeUpload(userId: string, filename: string, contentType: string, size?: number): Promise<string> {
    // Validate inputs
    if (!userId || !filename || !contentType) {
      throw new ValidationError('User ID, filename, and content type are required');
    }

    // Validate file type
    const allowedTypes = [
      'video/mp4',
      'video/webm',
      'video/ogg',
      'video/quicktime',
      'video/x-msvideo',
      'video/x-matroska'
    ];
    
    if (!allowedTypes.includes(contentType)) {
      throw new ValidationError('Unsupported file type');
    }

    // Validate file size (max 10GB)
    const maxSize = 10 * 1024 * 1024 * 1024; // 10GB in bytes
    if (size && size > maxSize) {
      throw new ValidationError('File size exceeds maximum allowed size of 10GB');
    }

    try {
      // Rate limiting check
      if (this.rateLimitService) {
        const isAllowed = await this.rateLimitService.isAllowed(`upload:${userId}`, 10, 3600); // 10 uploads per hour
        if (!isAllowed) {
          throw new BusinessLogicError('Upload rate limit exceeded');
        }
      }

      // Generate upload URL using TUS server
      if (this.tusServer) {
        const uploadId = uuidv4();
        const uploadUrl = `${process.env.TUS_SERVER_URL || 'https://tus.video.nexliox.com'}/files/${uploadId}`;
        
        // Store upload metadata
        if (this.cacheService) {
          await this.cacheService.set(
            `upload:${uploadId}`,
            {
              userId,
              filename,
              contentType,
              size,
              createdAt: new Date()
            },
            INCOMPLETE_UPLOAD_TTL_HOURS * 3600 // TTL in seconds
          );
        }
        
        // Log the initialization
        Logger.info('Upload initialized', { uploadId, userId, filename });
        
        return uploadUrl;
      } else {
        // Fallback if TUS server is not configured
        const uploadId = uuidv4();
        const uploadUrl = `${process.env.UPLOAD_SERVER_URL || 'https://upload.video.nexliox.com'}/upload/${uploadId}`;
        
        // Log the initialization
        Logger.info('Upload initialized (fallback)', { uploadId, userId, filename });
        
        return uploadUrl;
      }
    } catch (error) {
      Logger.error('Error initializing upload', error as Error, { userId, filename });
      throw new AppError('Failed to initialize upload', 'UPLOAD_INIT_ERROR', 500);
    }
  }

  async completeUpload(uploadId: string): Promise<{ videoId: string; status: string }> {
    if (!uploadId) {
      throw new ValidationError('Upload ID is required');
    }

    try {
      // Get upload metadata
      let uploadMetadata: any = null;
      if (this.cacheService) {
        uploadMetadata = await this.cacheService.get(`upload:${uploadId}`);
      }

      if (!uploadMetadata) {
        throw new NotFoundError('Upload not found or expired');
      }

      const { userId, filename, contentType, size } = uploadMetadata;

      // Create video record
      const video: Video = {
        id: uuidv4(),
        userId,
        title: filename.replace(/\.[^/.]+$/, ""), // Remove extension
        description: '',
        duration: 0, // Will be updated after processing
        storageRefs: {
          original: `${process.env.STORAGE_BASE_URL || 'https://storage.video.nexliox.com'}/videos/${uuidv4()}/${filename}`, // Use UUID since video.id is not available yet
          transcoded: {},
          thumbnail: ''
        },
        captionsRef: '',
        viewCounts: {
          total: 0,
          credited: 0
        },
        status: 'processing',
        visibility: 'public',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const createdVideo = await this.videoRepository.create(video);
      
      // Delete upload metadata from cache
      if (this.cacheService) {
        await this.cacheService.del(`upload:${uploadId}`);
      }
      
      // Trigger transcoding
      await this.triggerTranscoding(createdVideo.id);
      
      // Log the completion
      Logger.info('Upload completed', { uploadId, videoId: createdVideo.id, userId });
      
      return {
        videoId: createdVideo.id,
        status: 'processing'
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error completing upload', error as Error, { uploadId });
      throw new AppError('Failed to complete upload', 'UPLOAD_COMPLETE_ERROR', 500);
    }
  }

  // Video playback
  async getVideoManifest(videoId: string, userRegion?: string): Promise<{ manifestUrl: string; expiresAt: Date }> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Check if video is published
      if (video.status !== 'published') {
        throw new BusinessLogicError('Video is not available for playback');
      }

      // Check visibility
      if (video.visibility === 'private' && !userRegion) {
        throw new BusinessLogicError('Access denied');
      }

      // Check geo-restrictions if applicable
      if (userRegion && this.geoRestrictionService) {
        const isAccessible = await this.isVideoAccessibleFromRegion(videoId, userRegion);
        if (!isAccessible) {
          throw new BusinessLogicError('Video is not available in your region');
        }
      }

      // Generate signed manifest URL
      const manifestUrl = `${process.env.CDN_BASE_URL || 'https://cdn.video.nexliox.com'}/manifests/${videoId}.m3u8`;
      const expiresAt = new Date(Date.now() + (parseInt(process.env.MANIFEST_TTL_SECONDS || '3600') * 1000));
      
      // Add signature if DRM is enabled
      if (video.drm?.enabled && this.drmService) {
        const signedUrl = await this.drmService.signManifestUrl(manifestUrl, videoId, expiresAt);
        return {
          manifestUrl: signedUrl,
          expiresAt
        };
      }
      
      // Log the manifest request
      Logger.info('Video manifest requested', { videoId, userRegion });
      
      return {
        manifestUrl,
        expiresAt
      };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BusinessLogicError) {
        throw error;
      }
      Logger.error('Error getting video manifest', error as Error, { videoId });
      throw new AppError('Failed to get video manifest', 'MANIFEST_FETCH_ERROR', 500);
    }
  }

  validateSignedToken(token: string, videoId: string): { isValid: boolean; isExpired: boolean } {
    // Simple token validation - in a real implementation, this would use cryptographic verification
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return { isValid: false, isExpired: false };
      }

      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
      
      if (payload.videoId !== videoId) {
        return { isValid: false, isExpired: false };
      }
      
      const isExpired = payload.exp < Math.floor(Date.now() / 1000);
      
      return { isValid: true, isExpired };
    } catch (error) {
      return { isValid: false, isExpired: false };
    }
  }

  // Video processing
  async requestCaptions(videoId: string): Promise<{ status: string }> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Send request to AI Gateway for captioning
      if (this.aiGatewayClient) {
        await this.aiGatewayClient.requestCaptions(videoId, video.storageRefs.original);
      }

      // Update video status
      await this.videoRepository.update(videoId, {
        captionsRef: 'pending',
        updatedAt: new Date()
      });
      
      // Log the caption request
      Logger.info('Captions requested', { videoId });
      
      return { status: 'processing' };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error requesting captions', error as Error, { videoId });
      throw new AppError('Failed to request captions', 'CAPTIONS_REQUEST_ERROR', 500);
    }
  }

  async getCaptions(videoId: string): Promise<{ captions: string; language: string } | null> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      if (!video.captionsRef || video.captionsRef === 'pending') {
        return null;
      }

      // In a real implementation, this would fetch the captions from storage
      // For now, we'll return a placeholder
      return {
        captions: 'Captions content would be here',
        language: 'en'
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error getting captions', error as Error, { videoId });
      throw new AppError('Failed to get captions', 'CAPTIONS_FETCH_ERROR', 500);
    }
  }

  async getPlaylistPatterns(): Promise<{ patterns: Array<{ type: string; previewDuration: number }> }> {
    // Return predefined playlist patterns
    return {
      patterns: [
        {
          type: 'mixed',
          previewDuration: 20
        },
        {
          type: 'sequential',
          previewDuration: 30
        },
        {
          type: 'random',
          previewDuration: 15
        }
      ]
    };
  }

  // View tracking
  async trackView(videoId: string, userId: string, playbackPosition: number, viewportFraction: number, duration: number, ipAddress?: string, userAgent?: string): Promise<void> {
    if (!videoId || !userId || playbackPosition < 0 || viewportFraction < 0 || duration <= 0) {
      throw new ValidationError('Valid video ID, user ID, playback position, viewport fraction, and duration are required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Check if view should be counted based on business rules
      const shouldCountView = this.shouldCountView(playbackPosition, viewportFraction, duration);
      
      // Create view record
      const view: Omit<VideoView, 'id'> = {
        videoId,
        userId,
        playbackPosition,
        viewportFraction,
        counted: shouldCountView,
        ipAddress,
        userAgent,
        createdAt: new Date()
      };

      await this.videoViewRepository.create(view as any);
      
      // Update view counts if view is counted
      if (shouldCountView) {
        const totalViews = await this.videoViewRepository.getViewCount(videoId);
        const creditedViews = await this.videoViewRepository.getCreditedViewCount(videoId);
        
        await this.videoRepository.updateViewCounts(videoId, totalViews, creditedViews);
      }
      
      // Detect fraud
      await this.detectFraud(videoId);
      
      // Log the view tracking
      Logger.info('View tracked', { videoId, userId, shouldCountView });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error tracking view', error as Error, { videoId, userId });
      throw new AppError('Failed to track view', 'VIEW_TRACK_ERROR', 500);
    }
  }

  private shouldCountView(playbackPosition: number, viewportFraction: number, duration: number): boolean {
    // View credit logic based on business rules
    const isShortVideo = duration < SHORT_THRESHOLD_SECONDS;
    
    if (isShortVideo) {
      // For short videos, both conditions must be met
      return (
        viewportFraction >= VIEWPORT_FRACTION_THRESHOLD &&
        playbackPosition >= duration * PLAYBACK_POSITION_THRESHOLD
      );
    } else {
      // For long videos, either condition is sufficient
      return (
        viewportFraction >= VIEWPORT_FRACTION_THRESHOLD ||
        playbackPosition >= duration * PLAYBACK_POSITION_THRESHOLD
      );
    }
  }

  async getVideoMetrics(videoId: string): Promise<{ totalViews: number; creditedViews: number }> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      const totalViews = await this.videoViewRepository.getViewCount(videoId);
      const creditedViews = await this.videoViewRepository.getCreditedViewCount(videoId);
      
      return {
        totalViews,
        creditedViews
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error getting video metrics', error as Error, { videoId });
      throw new AppError('Failed to get video metrics', 'METRICS_FETCH_ERROR', 500);
    }
  }

  // Fraud detection
  async detectFraud(videoId: string): Promise<{ isFraudulent: boolean; reasons: string[] }> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Get recent views for fraud detection
      const since = new Date(Date.now() - 3600000); // Last hour
      const recentViews = await this.videoViewRepository.findRecentViews(since);
      
      // Group views by IP (in a real implementation, we'd have IP data)
      const ipGroups: Record<string, VideoView[]> = {};
      for (const view of recentViews) {
        // Placeholder for IP - in real implementation, we'd have actual IP data
        const ip = '127.0.0.1';
        if (!ipGroups[ip]) {
          ipGroups[ip] = [];
        }
        ipGroups[ip].push(view);
      }
      
      const reasons: string[] = [];
      let isFraudulent = false;
      
      // Check for suspicious patterns
      for (const [ip, views] of Object.entries(ipGroups)) {
        if (views.length > AUTO_FLAG_FRAUD_THRESHOLD) {
          isFraudulent = true;
          reasons.push(`Too many views from IP ${ip} (${views.length} views in the last hour)`);
          
          // Alert if alerting service is configured
          if (this.alertingService) {
            this.alertingService.sendAlert({
              type: 'FRAUD_DETECTION',
              message: `Potential fraud detected: ${views.length} views from IP ${ip}`,
              videoId,
              ip,
              viewCount: views.length
            });
          }
        }
      }
      
      return {
        isFraudulent,
        reasons
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error detecting fraud', error as Error, { videoId });
      throw new AppError('Failed to detect fraud', 'FRAUD_DETECT_ERROR', 500);
    }
  }

  // Content safety
  async checkVideoContentSafety(videoId: string): Promise<{ isSafe: boolean; violations: string[]; action: 'allow' | 'review' | 'block' }> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Send request to AI Gateway for content safety analysis
      if (this.aiGatewayClient) {
        const result = await this.aiGatewayClient.analyzeContent(videoId, video.storageRefs.original);
        return result;
      }
      
      // Default to allow if AI Gateway is not configured
      return {
        isSafe: true,
        violations: [],
        action: 'allow'
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error checking video content safety', error as Error, { videoId });
      throw new AppError('Failed to check video content safety', 'CONTENT_SAFETY_CHECK_ERROR', 500);
    }
  }

  // Copyright management
  async matchFingerprint(videoId: string): Promise<{ matches: CopyrightMatch[] }> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Get video fingerprint
      const fingerprint = await this.videoFingerprintRepository.findByVideoId(videoId);
      if (!fingerprint) {
        throw new BusinessLogicError('Video fingerprint not found');
      }

      // Find matching fingerprints
      const matchingFingerprints = await this.videoFingerprintRepository.findByFingerprintHash(fingerprint.fingerprintHash);
      
      const matches: CopyrightMatch[] = [];
      for (const match of matchingFingerprints) {
        if (match.videoId === videoId) continue; // Skip self-matches
        
        // Get policy for the reference video
        const policy = await this.copyrightPolicyRepository.findByReferenceId(match.videoId);
        
        const copyrightMatch: CopyrightMatch = {
          id: uuidv4(),
          videoId,
          referenceId: match.videoId,
          matchScore: 0.95, // Placeholder score
          policy: policy || {
            id: 'default-policy',
            referenceId: match.videoId,
            action: 'track',
            createdAt: new Date(),
            updatedAt: new Date()
          } as CopyrightPolicy,
          status: 'pending',
          startTime: 0,
          endTime: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        matches.push(copyrightMatch);
        
        // Save the match
        await this.copyrightMatchRepository.create(copyrightMatch);
      }
      
      // Log the fingerprint matching
      Logger.info('Fingerprint matching completed', { videoId, matchCount: matches.length });
      
      return { matches };
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BusinessLogicError) {
        throw error;
      }
      Logger.error('Error matching fingerprint', error as Error, { videoId });
      throw new AppError('Failed to match fingerprint', 'FINGERPRINT_MATCH_ERROR', 500);
    }
  }

  async fileCopyrightDispute(matchId: string, filerUserId: string, reason: string, description?: string, evidenceUrls?: string[]): Promise<CopyrightDispute> {
    if (!matchId || !filerUserId || !reason) {
      throw new ValidationError('Match ID, filer user ID, and reason are required');
    }

    try {
      // Get the copyright match
      const match = await this.copyrightMatchRepository.findById(matchId);
      if (!match) {
        throw new NotFoundError('Copyright match not found');
      }

      // Create dispute
      const dispute: Omit<CopyrightDispute, 'id' | 'createdAt' | 'updatedAt'> = {
        matchId,
        videoId: match.videoId,
        filerUserId,
        reason,
        description: description || '',
        status: 'pending',
        evidenceUrls: evidenceUrls || []
      };

      const createdDispute = await this.copyrightDisputeRepository!.create(dispute);
      
      // Update match status
      await this.copyrightMatchRepository.update(matchId, {
        status: 'disputed'
      });
      
      // Log the dispute filing
      Logger.info('Copyright dispute filed', { disputeId: createdDispute.id, matchId, filerUserId });
      
      return createdDispute;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error filing copyright dispute', error as Error, { matchId, filerUserId });
      throw new AppError('Failed to file copyright dispute', 'COPYRIGHT_DISPUTE_FILE_ERROR', 500);
    }
  }

  async getCopyrightDispute(disputeId: string): Promise<CopyrightDispute | null> {
    if (!disputeId) {
      throw new ValidationError('Dispute ID is required');
    }

    try {
      return await this.copyrightDisputeRepository!.findById(disputeId);
    } catch (error) {
      Logger.error('Error fetching copyright dispute', error as Error, { disputeId });
      throw new AppError('Failed to fetch copyright dispute', 'COPYRIGHT_DISPUTE_FETCH_ERROR', 500);
    }
  }

  async getCopyrightDisputes(): Promise<CopyrightDispute[]> {
    try {
      return await this.copyrightDisputeRepository!.findAll();
    } catch (error) {
      Logger.error('Error fetching copyright disputes', error as Error);
      throw new AppError('Failed to fetch copyright disputes', 'COPYRIGHT_DISPUTES_FETCH_ERROR', 500);
    }
  }

  async getCopyrightDisputesByVideo(videoId: string): Promise<CopyrightDispute[]> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      return await this.copyrightDisputeRepository!.findByVideoId(videoId);
    } catch (error) {
      Logger.error('Error fetching copyright disputes by video', error as Error, { videoId });
      throw new AppError('Failed to fetch copyright disputes', 'COPYRIGHT_DISPUTES_FETCH_ERROR', 500);
    }
  }

  async updateCopyrightDisputeStatus(disputeId: string, status: CopyrightDispute['status'], resolution?: string): Promise<CopyrightDispute> {
    if (!disputeId || !status) {
      throw new ValidationError('Dispute ID and status are required');
    }

    try {
      const dispute = await this.copyrightDisputeRepository!.findById(disputeId);
      if (!dispute) {
        throw new NotFoundError('Copyright dispute not found');
      }

      const updates: Partial<CopyrightDispute> = {
        status,
        updatedAt: new Date()
      };

      if (resolution) {
        updates.resolution = resolution;
      }

      const updatedDispute = await this.copyrightDisputeRepository!.update(disputeId, updates);
      
      // Log the status update
      Logger.info('Copyright dispute status updated', { disputeId, status });
      
      return updatedDispute;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error updating copyright dispute status', error as Error, { disputeId });
      throw new AppError('Failed to update copyright dispute status', 'COPYRIGHT_DISPUTE_UPDATE_ERROR', 500);
    }
  }

  async resolveCopyrightDispute(disputeId: string, resolution: string): Promise<CopyrightDispute> {
    return await this.updateCopyrightDisputeStatus(disputeId, 'resolved', resolution);
  }

  async dismissCopyrightDispute(disputeId: string, reason: string): Promise<CopyrightDispute> {
    return await this.updateCopyrightDisputeStatus(disputeId, 'dismissed', reason);
  }

  // DMCA Takedown
  async fileDMCATakedown(videoId: string, filerUserId: string, reason: string, description?: string, evidenceUrls?: string[]): Promise<CopyrightDispute> {
    if (!videoId || !filerUserId || !reason) {
      throw new ValidationError('Video ID, filer user ID, and reason are required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Create DMCA takedown as a special type of copyright dispute
      const dispute: Omit<CopyrightDispute, 'id' | 'createdAt' | 'updatedAt'> = {
        matchId: '', // No specific match for DMCA
        videoId,
        filerUserId,
        reason,
        description: description || '',
        status: 'pending',
        evidenceUrls: evidenceUrls || [],
      };

      const createdDispute = await this.copyrightDisputeRepository!.create(dispute as any);
      
      // Update video status
      await this.videoRepository.update(videoId, {
        status: 'blocked',
        updatedAt: new Date()
      });
      
      // Log the DMCA filing
      Logger.info('DMCA takedown filed', { disputeId: createdDispute.id, videoId, filerUserId });
      
      return createdDispute;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error filing DMCA takedown', error as Error, { videoId, filerUserId });
      throw new AppError('Failed to file DMCA takedown', 'DMCA_TAKEDOWN_ERROR', 500);
    }
  }

  // Region-specific copyright policy enforcement
  async enforceRegionSpecificCopyrightPolicy(videoId: string, userRegion: string): Promise<boolean> {
    if (!videoId || !userRegion) {
      throw new ValidationError('Video ID and user region are required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Get copyright matches for this video
      const matches = await this.copyrightMatchRepository.findByVideoId(videoId);
      
      for (const match of matches) {
        if (match.policy) {
          // Check if policy applies to this region
          // This is a simplified implementation - in reality, this would be more complex
          const policyApplies = match.policy.region === userRegion || match.policy.region === 'GLOBAL';
          
          if (policyApplies) {
            switch (match.policy.action) {
              case 'block':
                // Block the video in this region
                await this.videoRepository.update(videoId, {
                  status: 'blocked',
                  updatedAt: new Date()
                });
                return true;
                
              case 'monetize':
                // Allow but flag for monetization review
                Logger.info('Video flagged for monetization review due to regional copyright policy', { videoId, userRegion });
                return false;
                
              case 'track':
                // Allow but track views
                Logger.info('Video views will be tracked due to regional copyright policy', { videoId, userRegion });
                return false;
            }
          }
        }
      }
      
      return false;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error enforcing region-specific copyright policy', error as Error, { videoId, userRegion });
      throw new AppError('Failed to enforce region-specific copyright policy', 'REGION_POLICY_ENFORCE_ERROR', 500);
    }
  }

  // Geo-restrictions
  async setVideoGeoRestrictions(videoId: string, allowedRegions: string[], blockedRegions: string[], whitelistMode: boolean): Promise<Video> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      if (this.geoRestrictionService) {
        await this.geoRestrictionService.setRestrictions(videoId, {
          allowedRegions,
          blockedRegions,
          whitelistMode
        });
      }

      // Update video with geo-restriction info
      const updatedVideo = await this.videoRepository.update(videoId, {
        geoRestrictions: {
          allowedRegions,
          blockedRegions,
          whitelistMode
        },
        updatedAt: new Date()
      });
      
      // Log the geo-restriction setting
      Logger.info('Video geo-restrictions set', { videoId });
      
      return updatedVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error setting video geo-restrictions', error as Error, { videoId });
      throw new AppError('Failed to set video geo-restrictions', 'GEO_RESTRICTIONS_SET_ERROR', 500);
    }
  }

  async getVideoGeoRestrictions(videoId: string): Promise<{ allowedRegions?: string[]; blockedRegions?: string[]; whitelistMode?: boolean } | null> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      if (this.geoRestrictionService) {
        return await this.geoRestrictionService.getRestrictions(videoId);
      }

      return video.geoRestrictions || null;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error getting video geo-restrictions', error as Error, { videoId });
      throw new AppError('Failed to get video geo-restrictions', 'GEO_RESTRICTIONS_GET_ERROR', 500);
    }
  }

  async removeVideoGeoRestrictions(videoId: string): Promise<void> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      if (this.geoRestrictionService) {
        await this.geoRestrictionService.removeRestrictions(videoId);
      }

      await this.videoRepository.update(videoId, {
        geoRestrictions: undefined,
        updatedAt: new Date()
      });
      
      // Log the geo-restriction removal
      Logger.info('Video geo-restrictions removed', { videoId });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error removing video geo-restrictions', error as Error, { videoId });
      throw new AppError('Failed to remove video geo-restrictions', 'GEO_RESTRICTIONS_REMOVE_ERROR', 500);
    }
  }

  async isVideoAccessibleFromRegion(videoId: string, userRegion: string): Promise<boolean> {
    if (!videoId || !userRegion) {
      throw new ValidationError('Video ID and user region are required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      if (this.geoRestrictionService) {
        return await this.geoRestrictionService.isAccessible(videoId, userRegion);
      }

      // If no geo-restriction service, check video's geoRestrictions property
      if (!video.geoRestrictions) {
        return true; // No restrictions
      }

      const { allowedRegions, blockedRegions, whitelistMode } = video.geoRestrictions;

      if (whitelistMode) {
        // Whitelist mode: only allowed regions can access
        return !!allowedRegions && allowedRegions.includes(userRegion);
      } else {
        // Blacklist mode: blocked regions cannot access
        return !blockedRegions || !blockedRegions.includes(userRegion);
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error checking video accessibility from region', error as Error, { videoId, userRegion });
      throw new AppError('Failed to check video accessibility', 'VIDEO_ACCESSIBILITY_CHECK_ERROR', 500);
    }
  }

  // SuperChat and Tip functionality
  async createSuperChat(superChat: Omit<SuperChat, 'id' | 'createdAt' | 'updatedAt'>): Promise<SuperChat> {
    // Validate inputs
    if (!superChat.videoId || !superChat.userId || superChat.amount <= 0) {
      throw new ValidationError('Video ID, user ID, and positive amount are required');
    }

    try {
      // Check if video exists
      const video = await this.videoRepository.findById(superChat.videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Process payment if payments service is available
      if (this.paymentsService) {
        await this.paymentsService.processPayment({
          fromUserId: superChat.userId,
          toUserId: video.userId, // Video owner
          amount: superChat.amount,
          currency: superChat.currency || 'USD',
          description: `SuperChat for video ${superChat.videoId}`
        });
      }

      // Create SuperChat record
      const newSuperChat: Omit<SuperChat, 'id'> = {
        ...superChat,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const createdSuperChat = await this.superChatRepository.create(newSuperChat);
      
      // Log the SuperChat creation
      Logger.info('SuperChat created', { superChatId: createdSuperChat.id, videoId: superChat.videoId, amount: superChat.amount });
      
      return createdSuperChat;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error creating SuperChat', error as Error, { videoId: superChat.videoId });
      throw new AppError('Failed to create SuperChat', 'SUPERCHAT_CREATE_ERROR', 500);
    }
  }

  async getSuperChatById(id: string): Promise<SuperChat | null> {
    if (!id) {
      throw new ValidationError('SuperChat ID is required');
    }

    try {
      return await this.superChatRepository.findById(id);
    } catch (error) {
      Logger.error('Error fetching SuperChat', error as Error, { superChatId: id });
      throw new AppError('Failed to fetch SuperChat', 'SUPERCHAT_FETCH_ERROR', 500);
    }
  }

  async getSuperChatsByVideoId(videoId: string, limit: number, offset: number): Promise<SuperChat[]> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.superChatRepository.findByVideoId(videoId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching SuperChats by video ID', error as Error, { videoId });
      throw new AppError('Failed to fetch SuperChats', 'SUPERCHATS_FETCH_ERROR', 500);
    }
  }

  async getSuperChatsByUserId(userId: string, limit: number, offset: number): Promise<SuperChat[]> {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.superChatRepository.findByUserId(userId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching SuperChats by user ID', error as Error, { userId });
      throw new AppError('Failed to fetch SuperChats', 'SUPERCHATS_FETCH_ERROR', 500);
    }
  }

  async updateSuperChat(id: string, updates: Partial<Omit<SuperChat, 'id' | 'createdAt' | 'updatedAt'>>): Promise<SuperChat> {
    if (!id) {
      throw new ValidationError('SuperChat ID is required');
    }

    try {
      const superChat = await this.superChatRepository.findById(id);
      if (!superChat) {
        throw new NotFoundError('SuperChat not found');
      }

      // Prevent updating certain fields
      const { id: _, createdAt: __, updatedAt: ___, ...allowedUpdates } = updates as any;
      
      const updatedSuperChat = await this.superChatRepository.update(id, {
        ...allowedUpdates,
        updatedAt: new Date()
      });
      
      // Log the SuperChat update
      Logger.info('SuperChat updated', { superChatId: id });
      
      return updatedSuperChat;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error updating SuperChat', error as Error, { superChatId: id });
      throw new AppError('Failed to update SuperChat', 'SUPERCHAT_UPDATE_ERROR', 500);
    }
  }

  async deleteSuperChat(id: string): Promise<void> {
    if (!id) {
      throw new ValidationError('SuperChat ID is required');
    }

    try {
      const superChat = await this.superChatRepository.findById(id);
      if (!superChat) {
        throw new NotFoundError('SuperChat not found');
      }

      await this.superChatRepository.delete(id);
      
      // Log the SuperChat deletion
      Logger.info('SuperChat deleted', { superChatId: id });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error deleting SuperChat', error as Error, { superChatId: id });
      throw new AppError('Failed to delete SuperChat', 'SUPERCHAT_DELETE_ERROR', 500);
    }
  }

  async getTotalSuperChatAmountForVideo(videoId: string): Promise<number> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const superChats = await this.superChatRepository.findByVideoId(videoId, 1000, 0);
      return superChats.reduce((total, sc) => total + sc.amount, 0);
    } catch (error) {
      Logger.error('Error calculating total SuperChat amount for video', error as Error, { videoId });
      throw new AppError('Failed to calculate total SuperChat amount', 'SUPERCHAT_TOTAL_CALC_ERROR', 500);
    }
  }

  async createTip(tip: Omit<Tip, 'id' | 'createdAt' | 'updatedAt'>): Promise<Tip> {
    // Validate inputs
    if (!tip.videoId || !tip.fromUserId || !tip.toUserId || tip.amount <= 0) {
      throw new ValidationError('Video ID, from user ID, to user ID, and positive amount are required');
    }

    try {
      // Check if video exists
      const video = await this.videoRepository.findById(tip.videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Process payment if payments service is available
      if (this.paymentsService) {
        await this.paymentsService.processPayment({
          fromUserId: tip.fromUserId,
          toUserId: tip.toUserId,
          amount: tip.amount,
          currency: tip.currency || 'USD',
          description: `Tip for video ${tip.videoId}`
        });
      }

      // Create Tip record
      const newTip: Omit<Tip, 'id'> = {
        ...tip,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const createdTip = await this.tipRepository.create(newTip);
      
      // Log the Tip creation
      Logger.info('Tip created', { tipId: createdTip.id, videoId: tip.videoId, amount: tip.amount });
      
      return createdTip;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error creating Tip', error as Error, { videoId: tip.videoId });
      throw new AppError('Failed to create Tip', 'TIP_CREATE_ERROR', 500);
    }
  }

  async getTipById(id: string): Promise<Tip | null> {
    if (!id) {
      throw new ValidationError('Tip ID is required');
    }

    try {
      return await this.tipRepository.findById(id);
    } catch (error) {
      Logger.error('Error fetching Tip', error as Error, { tipId: id });
      throw new AppError('Failed to fetch Tip', 'TIP_FETCH_ERROR', 500);
    }
  }

  async getTipsByVideoId(videoId: string, limit: number, offset: number): Promise<Tip[]> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.tipRepository.findByVideoId(videoId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching Tips by video ID', error as Error, { videoId });
      throw new AppError('Failed to fetch Tips', 'TIPS_FETCH_ERROR', 500);
    }
  }

  async getTipsByFromUserId(fromUserId: string, limit: number, offset: number): Promise<Tip[]> {
    if (!fromUserId) {
      throw new ValidationError('From user ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.tipRepository.findByFromUserId(fromUserId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching Tips by from user ID', error as Error, { fromUserId });
      throw new AppError('Failed to fetch Tips', 'TIPS_FETCH_ERROR', 500);
    }
  }

  async getTipsByToUserId(toUserId: string, limit: number, offset: number): Promise<Tip[]> {
    if (!toUserId) {
      throw new ValidationError('To user ID is required');
    }

    if (limit <= 0 || limit > 100) {
      throw new ValidationError('Limit must be between 1 and 100');
    }

    try {
      return await this.tipRepository.findByToUserId(toUserId, limit, offset);
    } catch (error) {
      Logger.error('Error fetching Tips by to user ID', error as Error, { toUserId });
      throw new AppError('Failed to fetch Tips', 'TIPS_FETCH_ERROR', 500);
    }
  }

  async updateTip(id: string, updates: Partial<Omit<Tip, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Tip> {
    if (!id) {
      throw new ValidationError('Tip ID is required');
    }

    try {
      const tip = await this.tipRepository.findById(id);
      if (!tip) {
        throw new NotFoundError('Tip not found');
      }

      // Prevent updating certain fields
      const { id: _, createdAt: __, updatedAt: ___, ...allowedUpdates } = updates as any;
      
      const updatedTip = await this.tipRepository.update(id, {
        ...allowedUpdates,
        updatedAt: new Date()
      });
      
      // Log the Tip update
      Logger.info('Tip updated', { tipId: id });
      
      return updatedTip;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error updating Tip', error as Error, { tipId: id });
      throw new AppError('Failed to update Tip', 'TIP_UPDATE_ERROR', 500);
    }
  }

  async deleteTip(id: string): Promise<void> {
    if (!id) {
      throw new ValidationError('Tip ID is required');
    }

    try {
      const tip = await this.tipRepository.findById(id);
      if (!tip) {
        throw new NotFoundError('Tip not found');
      }

      await this.tipRepository.delete(id);
      
      // Log the Tip deletion
      Logger.info('Tip deleted', { tipId: id });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error deleting Tip', error as Error, { tipId: id });
      throw new AppError('Failed to delete Tip', 'TIP_DELETE_ERROR', 500);
    }
  }

  async getTotalTipAmountReceivedByUser(userId: string): Promise<number> {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    try {
      const tips = await this.tipRepository.findByToUserId(userId, 1000, 0);
      return tips.reduce((total, tip) => total + tip.amount, 0);
    } catch (error) {
      Logger.error('Error calculating total tip amount received by user', error as Error, { userId });
      throw new AppError('Failed to calculate total tip amount', 'TIP_TOTAL_CALC_ERROR', 500);
    }
  }

  async getTotalTipAmountSentByUser(userId: string): Promise<number> {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    try {
      const tips = await this.tipRepository.findByFromUserId(userId, 1000, 0);
      return tips.reduce((total, tip) => total + tip.amount, 0);
    } catch (error) {
      Logger.error('Error calculating total tip amount sent by user', error as Error, { userId });
      throw new AppError('Failed to calculate total tip amount', 'TIP_TOTAL_CALC_ERROR', 500);
    }
  }

  // DRM functionality
  async enableDRMForVideo(videoId: string): Promise<Video> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Use DRM service to enable DRM
      if (this.drmService) {
        const updatedVideo = await this.drmService.enableDRM(video);
        const result = await this.videoRepository.update(videoId, updatedVideo);
        
        // Log the DRM enablement
        Logger.info('DRM enabled for video', { videoId, provider: updatedVideo.drm?.provider });
        
        return result;
      } else {
        // Fallback implementation if DRM service is not available
        const updatedVideo = await this.videoRepository.update(videoId, {
          drm: {
            enabled: true,
            provider: 'widevine',
            keyId: '',
            licenseUrl: ''
          },
          updatedAt: new Date()
        });
        
        // Log the DRM enablement
        Logger.info('DRM enabled for video (fallback)', { videoId });
        
        return updatedVideo;
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error enabling DRM for video', error as Error, { videoId });
      throw new AppError('Failed to enable DRM for video', 'DRM_ENABLE_ERROR', 500);
    }
  }

  async disableDRMForVideo(videoId: string): Promise<Video> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Use DRM service to disable DRM
      if (this.drmService) {
        const updatedVideo = await this.drmService.disableDRM(video);
        const result = await this.videoRepository.update(videoId, updatedVideo);
        
        // Log the DRM disablement
        Logger.info('DRM disabled for video', { videoId });
        
        return result;
      } else {
        // Fallback implementation if DRM service is not available
        const updatedVideo = await this.videoRepository.update(videoId, {
          drm: {
            enabled: false,
            provider: undefined,
            keyId: undefined,
            licenseUrl: undefined
          },
          updatedAt: new Date()
        });
        
        // Log the DRM disablement
        Logger.info('DRM disabled for video (fallback)', { videoId });
        
        return updatedVideo;
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error disabling DRM for video', error as Error, { videoId });
      throw new AppError('Failed to disable DRM for video', 'DRM_DISABLE_ERROR', 500);
    }
  }

  async requestDRMLicense(videoId: string, userId: string, deviceId: string): Promise<{ licenseToken: string; expiresAt: Date }> {
    if (!videoId || !userId || !deviceId) {
      throw new ValidationError('Video ID, user ID, and device ID are required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Check if DRM is enabled for this video
      if (!video.drm || !video.drm.enabled) {
        throw new BusinessLogicError('DRM is not enabled for this video');
      }

      // Use DRM service to generate license token
      if (this.drmService) {
        const licenseToken = await this.drmService.generateLicenseToken(videoId, userId, deviceId);
        const expiresAt = new Date(Date.now() + 3600000); // 1 hour expiration
        
        // Log the license request
        Logger.info('DRM license requested', { videoId, userId, deviceId });
        
        return { licenseToken, expiresAt };
      } else {
        // Fallback implementation if DRM service is not available
        const licenseToken = `license-${videoId}-${userId}-${deviceId}-${Date.now()}`;
        const expiresAt = new Date(Date.now() + 3600000); // 1 hour expiration
        
        // Log the license request
        Logger.info('DRM license requested (fallback)', { videoId, userId, deviceId });
        
        return { licenseToken, expiresAt };
      }
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof BusinessLogicError) {
        throw error;
      }
      Logger.error('Error requesting DRM license', error as Error, { videoId, userId, deviceId });
      throw new AppError('Failed to request DRM license', 'DRM_LICENSE_REQUEST_ERROR', 500);
    }
  }

  async validateDRMLicense(licenseToken: string): Promise<boolean> {
    if (!licenseToken) {
      throw new ValidationError('License token is required');
    }

    try {
      // Use DRM service to validate license token
      if (this.drmService) {
        const isValid = await this.drmService.validateLicenseToken(licenseToken);
        
        // Log the license validation
        Logger.info('DRM license validated', { licenseToken, isValid });
        
        return isValid;
      } else {
        // Fallback implementation if DRM service is not available
        // In a real implementation, this would involve validating the license token with a DRM license server
        // For now, we'll just check if it follows our expected format
        const isValid = licenseToken.startsWith('license-');
        
        // Log the license validation
        Logger.info('DRM license validated (fallback)', { licenseToken, isValid });
        
        return isValid;
      }
    } catch (error) {
      Logger.error('Error validating DRM license', error as Error, { licenseToken });
      throw new AppError('Failed to validate DRM license', 'DRM_LICENSE_VALIDATE_ERROR', 500);
    }
  }

  // AI Content Analysis Methods
  async analyzeVideoContent(videoId: string): Promise<{ 
    objects: Array<{ name: string; confidence: number; boundingBox: any }>;
    scenes: Array<{ description: string; timestamp: number }>;
    activities: Array<{ name: string; confidence: number; timestamp: number }>;
    explicitContent: Array<{ label: string; confidence: number; timestamp: number }>;
  }> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Send request to AI Gateway for video content analysis
      if (this.aiGatewayClient) {
        const result = await this.aiGatewayClient.analyzeVideoContent(video.storageRefs.original);
        return result;
      }
      
      // Default response if AI Gateway is not configured
      return {
        objects: [],
        scenes: [],
        activities: [],
        explicitContent: []
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error analyzing video content', error as Error, { videoId });
      throw new AppError('Failed to analyze video content', 'VIDEO_ANALYSIS_ERROR', 500);
    }
  }

  async generateVideoSummary(videoId: string): Promise<string> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Combine title and description for summarization
      const contentToSummarize = `${video.title}. ${video.description}`;
      
      // Send request to AI Gateway for content summarization
      if (this.aiGatewayClient) {
        const summary = await this.aiGatewayClient.summarizeContent(contentToSummarize);
        return summary;
      }
      
      // Default response if AI Gateway is not configured
      return `Summary of video titled: ${video.title}`;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error generating video summary', error as Error, { videoId });
      throw new AppError('Failed to generate video summary', 'VIDEO_SUMMARY_ERROR', 500);
    }
  }

  async generateSmartPreviews(videoId: string): Promise<Array<{ 
    start: number; 
    end: number; 
    description: string; 
    confidence: number 
  }>> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Send request to AI Gateway for smart preview generation
      if (this.aiGatewayClient) {
        const previews = await this.aiGatewayClient.generateSmartPreviews(
          video.storageRefs.original, 
          video.duration
        );
        return previews;
      }
      
      // Default response if AI Gateway is not configured
      return [{
        start: 0,
        end: 10,
        description: 'Default preview',
        confidence: 0.8
      }];
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error generating smart previews', error as Error, { videoId });
      throw new AppError('Failed to generate smart previews', 'SMART_PREVIEWS_ERROR', 500);
    }
  }

  // Helper methods
  private async triggerTranscoding(videoId: string): Promise<void> {
    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      // Define transcoding profiles
      const profiles = [
        { name: '240p', width: 426, height: 240 },
        { name: '360p', width: 640, height: 360 },
        { name: '480p', width: 854, height: 480 },
        { name: '720p', width: 1280, height: 720 },
        { name: '1080p', width: 1920, height: 1080 }
      ];

      // Create transcoding jobs for each profile
      for (const profile of profiles) {
        const job = {
          videoId,
          profile: profile.name,
          status: 'pending',
          assignedWorker: '',
          createdAt: new Date(),
          updatedAt: new Date()
        };

        await this.transcodingJobRepository.create(job as any);
      }
      
      // Log the transcoding trigger
      Logger.info('Transcoding triggered', { videoId });
    } catch (error) {
      Logger.error('Error triggering transcoding', error as Error, { videoId });
      // Don't throw error as this is a background process
    }
  }
  // Content expiry functionality
  async setVideoExpiry(videoId: string, expiresAt: Date, autoDelete: boolean = true): Promise<Video> {
    if (!videoId || !expiresAt) {
      throw new ValidationError('Video ID and expiry date are required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      const updatedVideo = await this.videoRepository.update(videoId, {
        expiry: {
          expiresAt,
          autoDelete
        },
        updatedAt: new Date()
      });
      
      // Store in cache for quick access
      if (this.cacheService) {
        await this.cacheService.set(`video:expiry:${videoId}`, expiresAt, 
          Math.floor((expiresAt.getTime() - Date.now()) / 1000));
      }
      
      Logger.info('Video expiry set', { videoId, expiresAt, autoDelete });
      
      return updatedVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error setting video expiry', error as Error, { videoId });
      throw new AppError('Failed to set video expiry', 'VIDEO_EXPIRY_SET_ERROR', 500);
    }
  }

  async getVideoExpiry(videoId: string): Promise<Date | null> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      // Check cache first
      if (this.cacheService) {
        const cachedExpiry = await this.cacheService.get(`video:expiry:${videoId}`);
        if (cachedExpiry) {
          return new Date(cachedExpiry);
        }
      }

      const video = await this.videoRepository.findById(videoId);
      if (!video || !video.expiry || !video.expiry.expiresAt) {
        return null;
      }

      return video.expiry.expiresAt;
    } catch (error) {
      Logger.error('Error getting video expiry', error as Error, { videoId });
      throw new AppError('Failed to get video expiry', 'VIDEO_EXPIRY_GET_ERROR', 500);
    }
  }

  async checkVideoExpired(videoId: string): Promise<boolean> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const expiry = await this.getVideoExpiry(videoId);
      if (!expiry) {
        return false;
      }

      const isExpired = expiry < new Date();
      
      // If expired and auto-delete is enabled, update video status
      if (isExpired) {
        const video = await this.videoRepository.findById(videoId);
        if (video && video.expiry?.autoDelete && video.status !== 'expired') {
          await this.videoRepository.update(videoId, {
            status: 'expired',
            updatedAt: new Date()
          });
        }
      }

      return isExpired;
    } catch (error) {
      Logger.error('Error checking video expiry', error as Error, { videoId });
      throw new AppError('Failed to check video expiry', 'VIDEO_EXPIRY_CHECK_ERROR', 500);
    }
  }

  async processExpiredVideos(): Promise<void> {
    try {
      // This would be implemented in a background job
      // In a real implementation, we would query for videos with expiry dates
      // and process them accordingly
      Logger.info('Video expiry processing would run in background job');
    } catch (error) {
      Logger.error('Error processing expired videos', error as Error);
      throw new AppError('Failed to process expired videos', 'EXPIRED_VIDEOS_PROCESS_ERROR', 500);
    }
  }

  // View-once functionality
  async enableViewOnceMode(videoId: string, allowedViewers?: string[]): Promise<Video> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      const updatedVideo = await this.videoRepository.update(videoId, {
        viewOnce: {
          enabled: true,
          viewed: false,
          allowedViewers: allowedViewers || []
        },
        updatedAt: new Date()
      });
      
      Logger.info('View-once mode enabled', { videoId, allowedViewers });
      
      return updatedVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error enabling view-once mode', error as Error, { videoId });
      throw new AppError('Failed to enable view-once mode', 'VIEW_ONCE_ENABLE_ERROR', 500);
    }
  }

  async isViewOnceModeEnabled(videoId: string): Promise<boolean> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video || !video.viewOnce) {
        return false;
      }

      return video.viewOnce.enabled;
    } catch (error) {
      Logger.error('Error checking view-once mode', error as Error, { videoId });
      throw new AppError('Failed to check view-once mode', 'VIEW_ONCE_CHECK_ERROR', 500);
    }
  }

  async hasVideoBeenViewed(videoId: string): Promise<boolean> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video || !video.viewOnce) {
        return false;
      }

      return !!video.viewOnce.viewed;
    } catch (error) {
      Logger.error('Error checking if video has been viewed', error as Error, { videoId });
      throw new AppError('Failed to check if video has been viewed', 'VIDEO_VIEWED_CHECK_ERROR', 500);
    }
  }

  async markVideoAsViewed(videoId: string): Promise<Video> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video || !video.viewOnce) {
        throw new NotFoundError('Video not found or view-once mode not enabled');
      }

      const updatedVideo = await this.videoRepository.update(videoId, {
        viewOnce: {
          ...video.viewOnce,
          viewed: true
        },
        updatedAt: new Date()
      });
      
      Logger.info('Video marked as viewed', { videoId });
      
      return updatedVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error marking video as viewed', error as Error, { videoId });
      throw new AppError('Failed to mark video as viewed', 'VIDEO_MARK_VIEWED_ERROR', 500);
    }
  }

  // Download permissions and watermarking
  async setDownloadPermissions(videoId: string, allowDownloads: boolean, watermarkText?: string, watermarkEnabled: boolean = false, allowedDownloaders?: string[]): Promise<Video> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      const updatedVideo = await this.videoRepository.update(videoId, {
        downloadPermissions: {
          allowDownloads,
          watermarkText,
          watermarkEnabled,
          allowedDownloaders: allowedDownloaders || []
        },
        updatedAt: new Date()
      });
      
      Logger.info('Download permissions set', { videoId, allowDownloads, watermarkEnabled });
      
      return updatedVideo;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error setting download permissions', error as Error, { videoId });
      throw new AppError('Failed to set download permissions', 'DOWNLOAD_PERMISSIONS_SET_ERROR', 500);
    }
  }

  async canDownloadVideo(videoId: string, userId?: string): Promise<boolean> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video || !video.downloadPermissions) {
        return false; // Default to no downloads if not specified
      }

      // If downloads are not allowed, return false
      if (!video.downloadPermissions.allowDownloads) {
        return false;
      }

      // If specific users are allowed and userId is provided, check if user is in the list
      if (video.downloadPermissions.allowedDownloaders && video.downloadPermissions.allowedDownloaders.length > 0 && userId) {
        return video.downloadPermissions.allowedDownloaders.includes(userId);
      }

      // If no specific allowed users are set, allow downloads
      return true;
    } catch (error) {
      Logger.error('Error checking download permissions', error as Error, { videoId, userId });
      throw new AppError('Failed to check download permissions', 'DOWNLOAD_PERMISSIONS_CHECK_ERROR', 500);
    }
  }

  async getWatermarkText(videoId: string): Promise<string | null> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video || !video.downloadPermissions || !video.downloadPermissions.watermarkText) {
        return null;
      }

      return video.downloadPermissions.watermarkText;
    } catch (error) {
      Logger.error('Error getting watermark text', error as Error, { videoId });
      throw new AppError('Failed to get watermark text', 'WATERMARK_GET_ERROR', 500);
    }
  }

  async isWatermarkEnabled(videoId: string): Promise<boolean> {
    if (!videoId) {
      throw new ValidationError('Video ID is required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video || !video.downloadPermissions) {
        return false;
      }

      return !!video.downloadPermissions.watermarkEnabled;
    } catch (error) {
      Logger.error('Error checking watermark status', error as Error, { videoId });
      throw new AppError('Failed to check watermark status', 'WATERMARK_CHECK_ERROR', 500);
    }
  }

  // Co-Watching Sessions
  async createCoWatchingSession(videoId: string, userId: string, sessionOptions?: { maxParticipants?: number; duration?: number; }): Promise<string> {
    if (!videoId || !userId) {
      throw new ValidationError('Video ID and user ID are required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      const sessionId = uuidv4();
      
      // Create session data
      const sessionData = {
        id: sessionId,
        videoId,
        hostUserId: userId,
        participants: [userId],
        maxParticipants: sessionOptions?.maxParticipants || 10,
        duration: sessionOptions?.duration || 3600000, // 1 hour default
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + (sessionOptions?.duration || 3600000))
      };
      
      // Store in cache
      if (this.cacheService) {
        await this.cacheService.set(`cowatching:session:${sessionId}`, sessionData, 
          Math.floor(sessionData.duration / 1000));
      }
      
      Logger.info('Co-watching session created', { sessionId, videoId, userId });
      
      return sessionId;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error creating co-watching session', error as Error, { videoId, userId });
      throw new AppError('Failed to create co-watching session', 'COWATCHING_CREATE_ERROR', 500);
    }
  }

  async joinCoWatchingSession(sessionId: string, userId: string): Promise<boolean> {
    if (!sessionId || !userId) {
      throw new ValidationError('Session ID and user ID are required');
    }

    try {
      if (this.cacheService) {
        const sessionData = await this.cacheService.get(`cowatching:session:${sessionId}`);
        if (!sessionData) {
          throw new NotFoundError('Co-watching session not found');
        }

        // Check if session is not full
        if (sessionData.participants.length >= sessionData.maxParticipants) {
          return false; // Session is full
        }

        // Check if user is already in the session
        if (sessionData.participants.includes(userId)) {
          return true; // Already joined
        }

        // Add user to participants
        sessionData.participants.push(userId);
        
        // Update the session in cache
        await this.cacheService.set(`cowatching:session:${sessionId}`, sessionData, 
          Math.floor((sessionData.expiresAt.getTime() - Date.now()) / 1000));
        
        Logger.info('User joined co-watching session', { sessionId, userId });
        
        return true;
      } else {
        return false; // Cache service required
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error joining co-watching session', error as Error, { sessionId, userId });
      throw new AppError('Failed to join co-watching session', 'COWATCHING_JOIN_ERROR', 500);
    }
  }

  async leaveCoWatchingSession(sessionId: string, userId: string): Promise<boolean> {
    if (!sessionId || !userId) {
      throw new ValidationError('Session ID and user ID are required');
    }

    try {
      if (this.cacheService) {
        const sessionData = await this.cacheService.get(`cowatching:session:${sessionId}`);
        if (!sessionData) {
          throw new NotFoundError('Co-watching session not found');
        }

        // Remove user from participants
        sessionData.participants = sessionData.participants.filter((id: string) => id !== userId);
        
        // Update the session in cache
        await this.cacheService.set(`cowatching:session:${sessionId}`, sessionData, 
          Math.floor((sessionData.expiresAt.getTime() - Date.now()) / 1000));
        
        Logger.info('User left co-watching session', { sessionId, userId });
        
        return true;
      } else {
        return false; // Cache service required
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error leaving co-watching session', error as Error, { sessionId, userId });
      throw new AppError('Failed to leave co-watching session', 'COWATCHING_LEAVE_ERROR', 500);
    }
  }

  async getCoWatchingSession(sessionId: string): Promise<any | null> {
    if (!sessionId) {
      throw new ValidationError('Session ID is required');
    }

    try {
      if (this.cacheService) {
        const sessionData = await this.cacheService.get(`cowatching:session:${sessionId}`);
        return sessionData || null;
      } else {
        return null; // Cache service required
      }
    } catch (error) {
      Logger.error('Error getting co-watching session', error as Error, { sessionId });
      throw new AppError('Failed to get co-watching session', 'COWATCHING_GET_ERROR', 500);
    }
  }

  // Skill-Swap functionality
  async createSkillSwapSession(videoId: string, userId: string, skillName: string, sessionOptions?: { maxParticipants?: number; duration?: number; }): Promise<string> {
    if (!videoId || !userId || !skillName) {
      throw new ValidationError('Video ID, user ID, and skill name are required');
    }

    try {
      const video = await this.videoRepository.findById(videoId);
      if (!video) {
        throw new NotFoundError('Video not found');
      }

      const sessionId = uuidv4();
      
      // Create session data
      const sessionData = {
        id: sessionId,
        videoId,
        hostUserId: userId,
        skillName,
        participants: [userId],
        maxParticipants: sessionOptions?.maxParticipants || 5, // Smaller for skill swaps
        duration: sessionOptions?.duration || 7200000, // 2 hours default for skill swaps
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + (sessionOptions?.duration || 7200000))
      };
      
      // Store in cache
      if (this.cacheService) {
        await this.cacheService.set(`skillswap:session:${sessionId}`, sessionData, 
          Math.floor(sessionData.duration / 1000));
      }
      
      Logger.info('Skill-swap session created', { sessionId, videoId, userId, skillName });
      
      return sessionId;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error creating skill-swap session', error as Error, { videoId, userId, skillName });
      throw new AppError('Failed to create skill-swap session', 'SKILLSWAP_CREATE_ERROR', 500);
    }
  }

  async joinSkillSwapSession(sessionId: string, userId: string): Promise<boolean> {
    if (!sessionId || !userId) {
      throw new ValidationError('Session ID and user ID are required');
    }

    try {
      if (this.cacheService) {
        const sessionData = await this.cacheService.get(`skillswap:session:${sessionId}`);
        if (!sessionData) {
          throw new NotFoundError('Skill-swap session not found');
        }

        // Check if session is not full
        if (sessionData.participants.length >= sessionData.maxParticipants) {
          return false; // Session is full
        }

        // Check if user is already in the session
        if (sessionData.participants.includes(userId)) {
          return true; // Already joined
        }

        // Add user to participants
        sessionData.participants.push(userId);
        
        // Update the session in cache
        await this.cacheService.set(`skillswap:session:${sessionId}`, sessionData, 
          Math.floor((sessionData.expiresAt.getTime() - Date.now()) / 1000));
        
        Logger.info('User joined skill-swap session', { sessionId, userId });
        
        return true;
      } else {
        return false; // Cache service required
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error joining skill-swap session', error as Error, { sessionId, userId });
      throw new AppError('Failed to join skill-swap session', 'SKILLSWAP_JOIN_ERROR', 500);
    }
  }

  async leaveSkillSwapSession(sessionId: string, userId: string): Promise<boolean> {
    if (!sessionId || !userId) {
      throw new ValidationError('Session ID and user ID are required');
    }

    try {
      if (this.cacheService) {
        const sessionData = await this.cacheService.get(`skillswap:session:${sessionId}`);
        if (!sessionData) {
          throw new NotFoundError('Skill-swap session not found');
        }

        // Remove user from participants
        sessionData.participants = sessionData.participants.filter((id: string) => id !== userId);
        
        // Update the session in cache
        await this.cacheService.set(`skillswap:session:${sessionId}`, sessionData, 
          Math.floor((sessionData.expiresAt.getTime() - Date.now()) / 1000));
        
        Logger.info('User left skill-swap session', { sessionId, userId });
        
        return true;
      } else {
        return false; // Cache service required
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      Logger.error('Error leaving skill-swap session', error as Error, { sessionId, userId });
      throw new AppError('Failed to leave skill-swap session', 'SKILLSWAP_LEAVE_ERROR', 500);
    }
  }

  async getSkillSwapSession(sessionId: string): Promise<any | null> {
    if (!sessionId) {
      throw new ValidationError('Session ID is required');
    }

    try {
      if (this.cacheService) {
        const sessionData = await this.cacheService.get(`skillswap:session:${sessionId}`);
        return sessionData || null;
      } else {
        return null; // Cache service required
      }
    } catch (error) {
      Logger.error('Error getting skill-swap session', error as Error, { sessionId });
      throw new AppError('Failed to get skill-swap session', 'SKILLSWAP_GET_ERROR', 500);
    }
  }
}
