import { FastifyInstance } from 'fastify';
import { AssetController } from '../../src/presentation/controllers/AssetController';
import { AssetService } from '../../src/application/services/AssetService';
import { AssetJobService } from '../../src/application/services/AssetJobService';
import { Asset, AssetJob, JobType, JobStatus } from '../../src/domain/models';

// Mock Fastify instance
const mockFastify = {
  post: jest.fn(),
  get: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn()
};

// Mock services
const mockAssetService = {
  createAsset: jest.fn(),
  getAssetById: jest.fn(),
  updateAsset: jest.fn(),
  deleteAsset: jest.fn()
};

const mockAssetJobService = {
  createJob: jest.fn(),
  getJobById: jest.fn(),
  getJobsByStatus: jest.fn(),
  updateJob: jest.fn(),
  deleteJob: jest.fn(),
  startJob: jest.fn(),
  completeJob: jest.fn(),
  failJob: jest.fn()
};

describe('AssetController', () => {
  let assetController: AssetController;
  let fastify: FastifyInstance;

  beforeEach(() => {
    assetController = new AssetController(
      mockAssetService as unknown as AssetService,
      mockAssetJobService as unknown as AssetJobService
    );
    fastify = mockFastify as unknown as FastifyInstance;
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('registerRoutes', () => {
    it('should register all routes', async () => {
      await assetController.registerRoutes(fastify);
      
      // Check that all routes are registered
      expect(fastify.post).toHaveBeenCalledWith('/assets', expect.any(Function));
      expect(fastify.get).toHaveBeenCalledWith('/assets/:assetId', expect.any(Function));
      expect(fastify.patch).toHaveBeenCalledWith('/assets/:assetId', expect.any(Function));
      expect(fastify.delete).toHaveBeenCalledWith('/assets/:assetId', expect.any(Function));
      expect(fastify.post).toHaveBeenCalledWith('/assets/:assetId/license-check', expect.any(Function));
      expect(fastify.get).toHaveBeenCalledWith('/assets/license-jobs/:jobId', expect.any(Function));
      expect(fastify.get).toHaveBeenCalledWith('/assets/:assetId/license-jobs', expect.any(Function));
    });
  });

  describe('POST /assets', () => {
    it('should create an asset', async () => {
      const assetData = {
        storageRef: 'storage-ref-123',
        metadata: { type: 'image', size: 1024 }
      };
      
      const expectedAsset = {
        ...assetData,
        id: 'asset123',
        createdAt: new Date()
      };
      
      mockAssetService.createAsset.mockResolvedValue(expectedAsset);
      
      await assetController.registerRoutes(fastify);
      
      // Get the handler function for POST /assets
      const postHandler = (fastify.post as jest.Mock).mock.calls.find(call => call[0] === '/assets')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        body: assetData,
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn()
      };
      
      await postHandler(mockRequest, mockReply);
      
      expect(mockReply.status).toHaveBeenCalledWith(201);
      expect(mockReply.send).toHaveBeenCalledWith({ asset: expectedAsset });
    });
    
    it('should return 400 if storage reference is missing', async () => {
      await assetController.registerRoutes(fastify);
      
      // Get the handler function for POST /assets
      const postHandler = (fastify.post as jest.Mock).mock.calls.find(call => call[0] === '/assets')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        body: {
          metadata: { type: 'image', size: 1024 }
        },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn()
      };
      
      await postHandler(mockRequest, mockReply);
      
      expect(mockReply.status).toHaveBeenCalledWith(400);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Storage reference is required' });
    });
  });

  describe('GET /assets/:assetId', () => {
    it('should return an asset by ID', async () => {
      const asset = {
        id: 'asset123',
        storageRef: 'storage-ref-123',
        metadata: { type: 'image', size: 1024 },
        createdAt: new Date()
      };
      
      mockAssetService.getAssetById.mockResolvedValue(asset);
      
      await assetController.registerRoutes(fastify);
      
      // Get the handler function for GET /assets/:assetId
      const getHandler = (fastify.get as jest.Mock).mock.calls.find(call => call[0] === '/assets/:assetId')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        params: { assetId: 'asset123' },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        send: jest.fn()
      };
      
      await getHandler(mockRequest, mockReply);
      
      expect(mockReply.send).toHaveBeenCalledWith({ asset });
    });
    
    it('should return 404 if asset is not found', async () => {
      mockAssetService.getAssetById.mockResolvedValue(null);
      
      await assetController.registerRoutes(fastify);
      
      // Get the handler function for GET /assets/:assetId
      const getHandler = (fastify.get as jest.Mock).mock.calls.find(call => call[0] === '/assets/:assetId')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        params: { assetId: 'nonexistent' },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn()
      };
      
      await getHandler(mockRequest, mockReply);
      
      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Asset not found' });
    });
  });

  describe('POST /assets/:assetId/license-check', () => {
    it('should create a license check job', async () => {
      const asset = {
        id: 'asset123',
        storageRef: 'storage-ref-123',
        metadata: { type: 'image', size: 1024 },
        createdAt: new Date()
      };
      
      const job = {
        id: 'job123',
        jobType: JobType.LICENSE_CHECK,
        status: JobStatus.PENDING,
        createdAt: new Date()
      };
      
      mockAssetService.getAssetById.mockResolvedValue(asset);
      mockAssetJobService.createJob.mockResolvedValue(job);
      
      await assetController.registerRoutes(fastify);
      
      // Get the handler function for POST /assets/:assetId/license-check
      const postLicenseCheckHandler = (fastify.post as jest.Mock).mock.calls.find(call => call[0] === '/assets/:assetId/license-check')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        params: { assetId: 'asset123' },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn()
      };
      
      await postLicenseCheckHandler(mockRequest, mockReply);
      
      expect(mockReply.status).toHaveBeenCalledWith(201);
      expect(mockReply.send).toHaveBeenCalledWith({ message: 'License check job created', job });
    });
    
    it('should return 404 if asset is not found for license check', async () => {
      mockAssetService.getAssetById.mockResolvedValue(null);
      
      await assetController.registerRoutes(fastify);
      
      // Get the handler function for POST /assets/:assetId/license-check
      const postLicenseCheckHandler = (fastify.post as jest.Mock).mock.calls.find(call => call[0] === '/assets/:assetId/license-check')[1];
      
      // Mock request and reply objects
      const mockRequest = {
        params: { assetId: 'nonexistent' },
        log: { error: jest.fn() }
      };
      
      const mockReply = {
        status: jest.fn().mockReturnThis(),
        send: jest.fn()
      };
      
      await postLicenseCheckHandler(mockRequest, mockReply);
      
      expect(mockReply.status).toHaveBeenCalledWith(404);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Asset not found' });
    });
  });
});