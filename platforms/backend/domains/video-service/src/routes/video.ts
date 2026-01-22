import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { VideoRepository } from '../repositories/VideoRepository';
import { Video, VideoProcessingJob } from '../models';

const videoRoutes: FastifyPluginAsync = async (fastify) => {
  const videoRepository = new VideoRepository();

  // Upload a video
  fastify.post('/upload', {
    schema: {
      description: 'Upload a video',
      tags: ['Videos'],
      body: Joi.object({
        userId: Joi.string().required(),
        userPersonaId: Joi.string().required(),
        title: Joi.string().required().max(200),
        description: Joi.string().max(1000),
        privacy: Joi.string().valid('public', 'friends', 'persona_only', 'private').default('public'),
        allowComments: Joi.boolean().default(true),
        allowDownloads: Joi.boolean().default(false),
        allowSharing: Joi.boolean().default(true),
        tags: Joi.array().items(Joi.string()).max(10).default([]),
        category: Joi.string().optional()
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                userPersonaId: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                originalVideoUrl: { type: 'string' },
                processedVideoUrls: { type: 'object', additionalProperties: { type: 'string' } },
                thumbnailUrls: { type: 'array', items: { type: 'string' } },
                duration: { type: 'number' },
                size: { type: 'number' },
                width: { type: 'number' },
                height: { type: 'number' },
                format: { type: 'string' },
                bitrate: { type: 'number' },
                fps: { type: 'number' },
                privacy: { type: 'string' },
                allowComments: { type: 'boolean' },
                allowDownloads: { type: 'boolean' },
                allowSharing: { type: 'boolean' },
                viewCount: { type: 'number' },
                likeCount: { type: 'number' },
                commentCount: { type: 'number' },
                isProcessed: { type: 'boolean' },
                processingStatus: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                category: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                publishedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const {
        userId, userPersonaId, title, description, privacy = 'public',
        allowComments = true, allowDownloads = false, allowSharing = true,
        tags = [], category
      } = req.body as any;
      
      // In a real implementation, we would handle the file upload here
      // For now, we'll create a placeholder video record
      const videoData = {
        userId,
        userPersonaId,
        title,
        description: description || '',
        originalVideoUrl: '', // This would be the URL to the uploaded file
        processedVideoUrls: {},
        thumbnailUrls: [],
        duration: 0, // Will be set after processing
        size: 0, // Will be set after upload
        width: 0, // Will be set after processing
        height: 0, // Will be set after processing
        format: '', // Will be set after processing
        bitrate: 0, // Will be set after processing
        fps: 0, // Will be set after processing
        privacy,
        allowComments,
        allowDownloads,
        allowSharing,
        tags,
        category,
        publishedAt: new Date()
      };
      
      const video = await videoRepository.createVideo(videoData);
      
      res.status(201).send({ success: true, data: video });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get a video by ID
  fastify.get('/:id', {
    schema: {
      description: 'Get a video by ID',
      tags: ['Videos'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                userPersonaId: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                originalVideoUrl: { type: 'string' },
                processedVideoUrls: { type: 'object', additionalProperties: { type: 'string' } },
                thumbnailUrls: { type: 'array', items: { type: 'string' } },
                duration: { type: 'number' },
                size: { type: 'number' },
                width: { type: 'number' },
                height: { type: 'number' },
                format: { type: 'string' },
                bitrate: { type: 'number' },
                fps: { type: 'number' },
                privacy: { type: 'string' },
                allowComments: { type: 'boolean' },
                allowDownloads: { type: 'boolean' },
                allowSharing: { type: 'boolean' },
                viewCount: { type: 'number' },
                likeCount: { type: 'number' },
                commentCount: { type: 'number' },
                isProcessed: { type: 'boolean' },
                processingStatus: { type: 'string' },
                processingError: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                category: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                publishedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      
      const video = await videoRepository.getVideoById(id);
      
      if (!video) {
        res.status(404).send({ success: false, message: 'Video not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: video });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get videos by user ID
  fastify.get('/user/:userId', {
    schema: {
      description: 'Get videos by user ID',
      tags: ['Videos'],
      params: Joi.object({
        userId: Joi.string().required()
      }),
      querystring: Joi.object({
        limit: Joi.number().default(20).max(100),
        offset: Joi.number().default(0)
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  userId: { type: 'string' },
                  userPersonaId: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  originalVideoUrl: { type: 'string' },
                  processedVideoUrls: { type: 'object', additionalProperties: { type: 'string' } },
                  thumbnailUrls: { type: 'array', items: { type: 'string' } },
                  duration: { type: 'number' },
                  size: { type: 'number' },
                  width: { type: 'number' },
                  height: { type: 'number' },
                  format: { type: 'string' },
                  bitrate: { type: 'number' },
                  fps: { type: 'number' },
                  privacy: { type: 'string' },
                  allowComments: { type: 'boolean' },
                  allowDownloads: { type: 'boolean' },
                  allowSharing: { type: 'boolean' },
                  viewCount: { type: 'number' },
                  likeCount: { type: 'number' },
                  commentCount: { type: 'number' },
                  isProcessed: { type: 'boolean' },
                  processingStatus: { type: 'string' },
                  processingError: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  category: { type: 'string' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  publishedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { userId } = req.params as { userId: string };
      const { limit = 20, offset = 0 } = req.query as { limit?: number, offset?: number };
      
      const videos = await videoRepository.getVideosByUserId(userId, limit, offset);
      
      res.status(200).send({ success: true, data: videos });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update a video
  fastify.put('/:id', {
    schema: {
      description: 'Update a video',
      tags: ['Videos'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      body: Joi.object({
        title: Joi.string().max(200),
        description: Joi.string().max(1000),
        privacy: Joi.string().valid('public', 'friends', 'persona_only', 'private'),
        allowComments: Joi.boolean(),
        allowDownloads: Joi.boolean(),
        allowSharing: Joi.boolean(),
        tags: Joi.array().items(Joi.string()).max(10),
        category: Joi.string().optional()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                userPersonaId: { type: 'string' },
                title: { type: 'string' },
                description: { type: 'string' },
                originalVideoUrl: { type: 'string' },
                processedVideoUrls: { type: 'object', additionalProperties: { type: 'string' } },
                thumbnailUrls: { type: 'array', items: { type: 'string' } },
                duration: { type: 'number' },
                size: { type: 'number' },
                width: { type: 'number' },
                height: { type: 'number' },
                format: { type: 'string' },
                bitrate: { type: 'number' },
                fps: { type: 'number' },
                privacy: { type: 'string' },
                allowComments: { type: 'boolean' },
                allowDownloads: { type: 'boolean' },
                allowSharing: { type: 'boolean' },
                viewCount: { type: 'number' },
                likeCount: { type: 'number' },
                commentCount: { type: 'number' },
                isProcessed: { type: 'boolean' },
                processingStatus: { type: 'string' },
                processingError: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                category: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                publishedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      const updateData = req.body as any;
      
      const updatedVideo = await videoRepository.updateVideo(id, updateData);
      
      if (!updatedVideo) {
        res.status(404).send({ success: false, message: 'Video not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: updatedVideo });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create a video processing job
  fastify.post('/:videoId/processing-jobs', {
    schema: {
      description: 'Create a video processing job',
      tags: ['Videos'],
      params: Joi.object({
        videoId: Joi.string().required()
      }),
      body: Joi.object({
        userId: Joi.string().required(),
        taskType: Joi.string().valid('transcode', 'thumbnail', 'analyze', 'watermark', 'optimize').required(),
        parameters: Joi.object().pattern(Joi.string(), Joi.any()).required()
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                videoId: { type: 'string' },
                userId: { type: 'string' },
                status: { type: 'string' },
                progress: { type: 'number' },
                taskType: { type: 'string' },
                parameters: { type: 'object', additionalProperties: true },
                startedAt: { type: 'string', format: 'date-time' },
                completedAt: { type: 'string', format: 'date-time' },
                error: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { videoId } = req.params as { videoId: string };
      const { userId, taskType, parameters } = req.body as any;
      
      const jobData = {
        videoId,
        userId,
        status: 'pending' as const,
        taskType,
        parameters
      };
      
      const job = await videoRepository.createVideoProcessingJob(jobData);
      
      res.status(201).send({ success: true, data: job });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get a video processing job
  fastify.get('/processing-jobs/:id', {
    schema: {
      description: 'Get a video processing job',
      tags: ['Videos'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                videoId: { type: 'string' },
                userId: { type: 'string' },
                status: { type: 'string' },
                progress: { type: 'number' },
                taskType: { type: 'string' },
                parameters: { type: 'object', additionalProperties: true },
                startedAt: { type: 'string', format: 'date-time' },
                completedAt: { type: 'string', format: 'date-time' },
                error: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      
      const job = await videoRepository.getVideoProcessingJobById(id);
      
      if (!job) {
        res.status(404).send({ success: false, message: 'Processing job not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: job });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
};

export const videoRoutes = fp(videoRoutes);