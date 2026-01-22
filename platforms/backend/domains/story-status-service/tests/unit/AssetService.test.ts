import { AssetServiceImpl } from '../../src/application/services/AssetServiceImpl';
import { Asset } from '../../src/domain/models';

// Mock repositories
const mockAssetRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

describe('AssetService', () => {
  let assetService: AssetServiceImpl;

  beforeEach(() => {
    assetService = new AssetServiceImpl(
      mockAssetRepository as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('createAsset', () => {
    it('should create an asset', async () => {
      const assetData = {
        storageRef: 'storage-ref-123',
        metadata: { type: 'image', size: 1024 }
      };
      
      const expectedAsset = {
        ...assetData,
        id: 'generated-id',
        createdAt: new Date()
      };
      
      mockAssetRepository.create.mockResolvedValue(expectedAsset);
      
      const result = await assetService.createAsset(assetData);
      
      expect(result).toEqual(expectedAsset);
      expect(mockAssetRepository.create).toHaveBeenCalledWith({
        ...assetData,
        id: 'generated-id',
        createdAt: expect.any(Date)
      });
    });
  });

  describe('getAssetById', () => {
    it('should return an asset by ID', async () => {
      const asset = {
        id: 'asset123',
        storageRef: 'storage-ref-123',
        metadata: { type: 'image', size: 1024 },
        createdAt: new Date()
      };
      
      mockAssetRepository.findById.mockResolvedValue(asset);
      
      const result = await assetService.getAssetById('asset123');
      
      expect(result).toEqual(asset);
      expect(mockAssetRepository.findById).toHaveBeenCalledWith('asset123');
    });

    it('should return null if asset is not found', async () => {
      mockAssetRepository.findById.mockResolvedValue(null);
      
      const result = await assetService.getAssetById('nonexistent');
      
      expect(result).toBeNull();
    });
  });

  describe('updateAsset', () => {
    it('should update an asset', async () => {
      const asset = {
        id: 'asset123',
        storageRef: 'updated-storage-ref',
        metadata: { type: 'image', size: 2048 },
        createdAt: new Date()
      };
      
      mockAssetRepository.update.mockResolvedValue(asset);
      
      const result = await assetService.updateAsset(asset);
      
      expect(result).toEqual(asset);
      expect(mockAssetRepository.update).toHaveBeenCalledWith(asset);
    });

    it('should throw an error if asset ID is missing', async () => {
      const asset = {
        storageRef: 'updated-storage-ref',
        metadata: { type: 'image', size: 2048 },
        createdAt: new Date()
      } as any;
      
      await expect(assetService.updateAsset(asset))
        .rejects
        .toThrow('Asset ID is required');
    });
  });

  describe('deleteAsset', () => {
    it('should delete an asset', async () => {
      await assetService.deleteAsset('asset123');
      
      expect(mockAssetRepository.delete).toHaveBeenCalledWith('asset123');
    });
  });
});