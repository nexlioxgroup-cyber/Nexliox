import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { AssetService } from '../../application/services/AssetService';
import { AssetJobService } from '../../application/services/AssetJobService';
import { Asset, AssetJob, JobType, JobStatus } from '../../domain/models';

export class AssetController {
  constructor(
    private assetService: AssetService,
    private assetJobService: AssetJobService
  ) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create a new asset
    fastify.post('/assets', async (request: FastifyRequest<{ Body: Omit<Asset, 'id' | 'createdAt'> }>, reply: FastifyReply) => {
      try {
        const assetData = request.body;
        
        // Validate inputs
        if (!assetData.storageRef) {
          return reply.status(400).send({ error: 'Storage reference is required' });
        }
        
        // Create the asset
        const asset = await this.assetService.createAsset(assetData);
        
        return reply.status(201).send({ asset });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get an asset by ID
    fastify.get('/assets/:assetId', async (request: FastifyRequest<{ Params: { assetId: string } }>, reply: FastifyReply) => {
      try {
        const { assetId } = request.params;
        
        // Validate assetId format
        if (!assetId || assetId.length < 1) {
          return reply.status(400).send({ error: 'Asset ID is required' });
        }
        
        const asset = await this.assetService.getAssetById(assetId);
        if (!asset) {
          return reply.status(404).send({ error: 'Asset not found' });
        }
        
        return reply.send({ asset });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update an asset
    fastify.patch('/assets/:assetId', async (request: FastifyRequest<{ Params: { assetId: string }, Body: Partial<Omit<Asset, 'id' | 'createdAt'>> }>, reply: FastifyReply) => {
      try {
        const { assetId } = request.params;
        
        // Validate assetId format
        if (!assetId || assetId.length < 1) {
          return reply.status(400).send({ error: 'Asset ID is required' });
        }
        
        // Get existing asset
        const existingAsset = await this.assetService.getAssetById(assetId);
        if (!existingAsset) {
          return reply.status(404).send({ error: 'Asset not found' });
        }
        
        // Update the asset
        const asset = await this.assetService.updateAsset({
          ...existingAsset,
          ...request.body
        });
        
        return reply.send({ asset });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Delete an asset
    fastify.delete('/assets/:assetId', async (request: FastifyRequest<{ Params: { assetId: string } }>, reply: FastifyReply) => {
      try {
        const { assetId } = request.params;
        
        // Validate assetId format
        if (!assetId || assetId.length < 1) {
          return reply.status(400).send({ error: 'Asset ID is required' });
        }
        
        await this.assetService.deleteAsset(assetId);
        return reply.send({ message: 'Asset deleted successfully' });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Create a license check job for an asset
    fastify.post('/assets/:assetId/license-check', async (request: FastifyRequest<{ Params: { assetId: string } }>, reply: FastifyReply) => {
      try {
        const { assetId } = request.params;
        
        // Validate assetId format
        if (!assetId || assetId.length < 1) {
          return reply.status(400).send({ error: 'Asset ID is required' });
        }
        
        // Verify asset exists
        const asset = await this.assetService.getAssetById(assetId);
        if (!asset) {
          return reply.status(404).send({ error: 'Asset not found' });
        }
        
        // Create a license check job
        const job = await this.assetJobService.createJob({
          jobType: JobType.LICENSE_CHECK,
          status: JobStatus.PENDING
        });
        
        return reply.status(201).send({ message: 'License check job created', job });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get license check job status
    fastify.get('/assets/license-jobs/:jobId', async (request: FastifyRequest<{ Params: { jobId: string } }>, reply: FastifyReply) => {
      try {
        const { jobId } = request.params;
        
        // Validate jobId format
        if (!jobId || jobId.length < 1) {
          return reply.status(400).send({ error: 'Job ID is required' });
        }
        
        const job = await this.assetJobService.getJobById(jobId);
        if (!job) {
          return reply.status(404).send({ error: 'Job not found' });
        }
        
        // Verify it's a license check job
        if (job.jobType !== JobType.LICENSE_CHECK) {
          return reply.status(400).send({ error: 'Job is not a license check job' });
        }
        
        return reply.send({ job });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get all license check jobs for an asset
    fastify.get('/assets/:assetId/license-jobs', async (request: FastifyRequest<{ Params: { assetId: string } }>, reply: FastifyReply) => {
      try {
        const { assetId } = request.params;
        
        // Validate assetId format
        if (!assetId || assetId.length < 1) {
          return reply.status(400).send({ error: 'Asset ID is required' });
        }
        
        // Verify asset exists
        const asset = await this.assetService.getAssetById(assetId);
        if (!asset) {
          return reply.status(404).send({ error: 'Asset not found' });
        }
        
        // In a real implementation, we would query jobs associated with this asset
        // For now, we'll return an empty array
        return reply.send({ jobs: [] });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}