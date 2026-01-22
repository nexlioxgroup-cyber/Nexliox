import { CreativeServiceImpl } from '../../../../src/application/services/CreativeServiceImpl';
import { Creative, CreativeType, CreativeStatus } from '../../../../src/domain/models/Creative';

describe('CreativeServiceImpl', () => {
  let creativeService: CreativeServiceImpl;
  let mockCreativeRepository: any;

  beforeEach(() => {
    mockCreativeRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findByCampaignId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    };

    creativeService = new CreativeServiceImpl(mockCreativeRepository);
  });

  describe('createCreative', () => {
    it('should create a new creative with draft status', async () => {
      const creativeData = {
        campaignId: 'campaign-123',
        name: 'Test Creative',
        type: CreativeType.IMAGE,
        url: 'https://example.com/creative.jpg',
        width: 300,
        height: 250,
        fileSize: 102400,
        mimeType: 'image/jpeg',
        metadata: { altText: 'Test Creative' }
      };

      const expectedCreative: Creative = {
        id: 'creative-123',
        ...creativeData,
        status: CreativeStatus.DRAFT,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockCreativeRepository.create.mockResolvedValue(expectedCreative);

      const result = await creativeService.createCreative(
        creativeData.campaignId,
        creativeData.name,
        creativeData.type,
        creativeData.url,
        creativeData.width,
        creativeData.height,
        creativeData.fileSize,
        creativeData.mimeType,
        creativeData.metadata
      );

      expect(result).toEqual(expectedCreative);
      expect(mockCreativeRepository.create).toHaveBeenCalledWith({
        ...creativeData,
        status: CreativeStatus.DRAFT
      });
    });
  });

  describe('getCreativeById', () => {
    it('should return a creative by id', async () => {
      const creative: Creative = {
        id: 'creative-123',
        campaignId: 'campaign-123',
        name: 'Test Creative',
        type: CreativeType.IMAGE,
        status: CreativeStatus.ACTIVE,
        url: 'https://example.com/creative.jpg',
        width: 300,
        height: 250,
        fileSize: 102400,
        mimeType: 'image/jpeg',
        metadata: { altText: 'Test Creative' },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockCreativeRepository.findById.mockResolvedValue(creative);

      const result = await creativeService.getCreativeById('creative-123');

      expect(result).toEqual(creative);
      expect(mockCreativeRepository.findById).toHaveBeenCalledWith('creative-123');
    });

    it('should return null if creative is not found', async () => {
      mockCreativeRepository.findById.mockResolvedValue(null);

      const result = await creativeService.getCreativeById('non-existent');

      expect(result).toBeNull();
      expect(mockCreativeRepository.findById).toHaveBeenCalledWith('non-existent');
    });
  });

  describe('approveCreative', () => {
    it('should update creative status to active', async () => {
      const updatedCreative: Creative = {
        id: 'creative-123',
        campaignId: 'campaign-123',
        name: 'Test Creative',
        type: CreativeType.IMAGE,
        status: CreativeStatus.ACTIVE,
        url: 'https://example.com/creative.jpg',
        width: 300,
        height: 250,
        fileSize: 102400,
        mimeType: 'image/jpeg',
        metadata: { altText: 'Test Creative' },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockCreativeRepository.update.mockResolvedValue(updatedCreative);

      const result = await creativeService.approveCreative('creative-123');

      expect(result).toEqual(updatedCreative);
      expect(mockCreativeRepository.update).toHaveBeenCalledWith('creative-123', { status: CreativeStatus.ACTIVE });
    });
  });
});