import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { DraftService } from '../../application/services/DraftService';
import { AssetJobService } from '../../application/services/AssetJobService';
import { Draft } from '../../domain/models';
import { validateSchema, createDraftSchema, updateDraftSchema, renderPreviewSchema, assetUploadInitSchema, assetUploadCompleteSchema } from '../../infrastructure/utils/validator';
import { ValidationError } from '../../application/errors/CustomError';
import { JobType, JobStatus } from '../../domain/models/AssetJob';

interface CreateDraftRequest {
  spec: any;
}

interface UpdateDraftRequest {
  spec: any;
}

interface RenderPreviewRequest {
  spec: any;
}

interface AssetUploadInitRequest {
  type: string;
  size: number;
  mimeType?: string;
}

interface AssetUploadCompleteRequest {
  assetId: string;
  storageRef: string;
}

export class DraftController {
  constructor(
    private draftService: DraftService,
    private assetJobService: AssetJobService
  ) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create a new draft
    fastify.post('/editor/drafts', async (request: FastifyRequest<{ Body: CreateDraftRequest }>, reply: FastifyReply) => {
      try {
        // Validate request body
        const validatedBody = validateSchema(createDraftSchema, request.body);
        const { spec } = validatedBody;
        
        // In a real implementation, we would get the user ID from the JWT token
        const userId = 'user-id-from-token';
        
        // Create the draft
        const draft = await this.draftService.createDraft({
          userId,
          spec,
          version: 1,
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
        });
        
        return reply.status(201).send({ draft });
      } catch (error: any) {
        request.log.error(error);
        if (error instanceof ValidationError) {
          return reply.status(400).send({ error: error.message, details: error.details });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get a draft
    fastify.get('/editor/drafts/:draftId', async (request: FastifyRequest<{ Params: { draftId: string } }>, reply: FastifyReply) => {
      try {
        const { draftId } = request.params;
        
        // Validate draftId format
        if (!draftId || draftId.length < 1) {
          return reply.status(400).send({ error: 'Draft ID is required' });
        }
        
        const draft = await this.draftService.getDraftById(draftId);
        if (!draft) {
          return reply.status(404).send({ error: 'Draft not found' });
        }
        
        return reply.send({ draft });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update a draft
    fastify.patch('/editor/drafts/:draftId', async (request: FastifyRequest<{ Params: { draftId: string }, Body: UpdateDraftRequest }>, reply: FastifyReply) => {
      try {
        const { draftId } = request.params;
        
        // Validate draftId format
        if (!draftId || draftId.length < 1) {
          return reply.status(400).send({ error: 'Draft ID is required' });
        }
        
        // Validate request body
        const validatedBody = validateSchema(updateDraftSchema, request.body);
        const { spec } = validatedBody;
        
        // Get existing draft
        const existingDraft = await this.draftService.getDraftById(draftId);
        if (!existingDraft) {
          return reply.status(404).send({ error: 'Draft not found' });
        }
        
        // Update the draft
        const draft = await this.draftService.updateDraft({
          ...existingDraft,
          spec: { ...existingDraft.spec, ...spec }
        });
        
        return reply.send({ draft });
      } catch (error: any) {
        request.log.error(error);
        if (error instanceof ValidationError) {
          return reply.status(400).send({ error: error.message, details: error.details });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Render preview
    fastify.post('/editor/render-preview', async (request: FastifyRequest<{ Body: RenderPreviewRequest }>, reply: FastifyReply) => {
      try {
        // Validate request body
        const validatedBody = validateSchema(renderPreviewSchema, request.body);
        const { spec } = validatedBody;
        
        // Create a render job
        const job = await this.assetJobService.createJob({
          jobType: JobType.RENDER,
          status: JobStatus.PENDING
        });
        
        // In a real implementation, this would return a presigned URL for the preview
        // and the client would poll for job completion
        const previewUrl = `https://storage.nexliox.com/preview/${job.id}`;
        
        return reply.send({ previewUrl, jobId: job.id });
      } catch (error: any) {
        request.log.error(error);
        if (error instanceof ValidationError) {
          return reply.status(400).send({ error: error.message, details: error.details });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Initialize asset upload
    fastify.post('/editor/assets/upload-init', async (request: FastifyRequest<{ Body: AssetUploadInitRequest }>, reply: FastifyReply) => {
      try {
        // Validate request body
        const validatedBody = validateSchema(assetUploadInitSchema, request.body);
        const { type, size, mimeType } = validatedBody;
        
        // In a real implementation, this would integrate with an object storage service
        // and return a presigned URL for direct upload from the client
        const assetId = 'generated-asset-id';
        const uploadUrl = 'https://storage.nexliox.com/upload/' + assetId;
        
        return reply.send({ uploadUrl, assetId });
      } catch (error: any) {
        request.log.error(error);
        if (error instanceof ValidationError) {
          return reply.status(400).send({ error: error.message, details: error.details });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Complete asset upload
    fastify.post('/editor/assets/complete', async (request: FastifyRequest<{ Body: AssetUploadCompleteRequest }>, reply: FastifyReply) => {
      try {
        // Validate request body
        const validatedBody = validateSchema(assetUploadCompleteSchema, request.body);
        const { assetId, storageRef } = validatedBody;
        
        // In a real implementation, this would create an asset record
        // and return the asset details
        return reply.send({ message: 'Asset uploaded successfully' });
      } catch (error: any) {
        request.log.error(error);
        if (error instanceof ValidationError) {
          return reply.status(400).send({ error: error.message, details: error.details });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Extend draft retention
    fastify.post('/editor/drafts/:draftId/extend', async (request: FastifyRequest<{ Params: { draftId: string } }>, reply: FastifyReply) => {
      try {
        const { draftId } = request.params;
        
        // Validate draftId format
        if (!draftId || draftId.length < 1) {
          return reply.status(400).send({ error: 'Draft ID is required' });
        }
        
        // In a real implementation, we would get the user ID from the JWT token
        const userId = 'user-id-from-token';
        
        // Extend draft retention
        const draft = await this.draftService.extendDraftRetention(userId, draftId);
        
        if (!draft) {
          return reply.status(404).send({ error: 'Draft not found or access denied' });
        }
        
        return reply.send({ message: 'Draft retention extended successfully', draft });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}