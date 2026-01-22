import { VideoServiceImpl } from '../../src/application/services/VideoServiceImpl';
import { CopyrightDispute } from '../../src/domain/models/CopyrightDispute';
import { CopyrightMatch } from '../../src/domain/models/CopyrightMatch';

// Mock repositories
const mockVideoRepository = {
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findByUserId: jest.fn()
};

const mockTranscodingJobRepository = {
  create: jest.fn(),
  findByVideoId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockVideoViewRepository = {
  create: jest.fn(),
  findByVideoId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockVideoFingerprintRepository = {
  create: jest.fn(),
  findByVideoId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findByFingerprintHash: jest.fn()
};

const mockCopyrightMatchRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByVideoId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockCopyrightPolicyRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByReferenceId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockCopyrightDisputeRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByMatchId: jest.fn(),
  findByVideoId: jest.fn(),
  findByStatus: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findAll: jest.fn()
};

const mockMetrics = {
  copyrightDisputesOpenedTotal: {
    inc: jest.fn()
  }
};

describe('CopyrightDisputeService', () => {
  let videoService: VideoServiceImpl;
  let mockMatch: CopyrightMatch;
  let mockDispute: CopyrightDispute;

  beforeEach(() => {
    videoService = new VideoServiceImpl(
      mockVideoRepository as any,
      mockTranscodingJobRepository as any,
      mockVideoViewRepository as any,
      mockVideoFingerprintRepository as any,
      mockCopyrightMatchRepository as any,
      mockCopyrightPolicyRepository as any
    ) as any;

    // Set the copyright dispute repository
    (videoService as any).copyrightDisputeRepository = mockCopyrightDisputeRepository;
    (videoService as any).metrics = mockMetrics;

    mockMatch = {
      id: 'match-123',
      videoId: 'video-123',
      referenceId: 'ref-123',
      matchScore: 0.95,
      policy: {
        id: 'policy-123',
        referenceId: 'ref-123',
        action: 'block',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      status: 'confirmed',
      startTime: 10,
      endTime: 20,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    mockDispute = {
      id: 'dispute-123',
      matchId: 'match-123',
      videoId: 'video-123',
      filerUserId: 'user-123',
      reason: 'Fair use',
      description: 'This is educational content',
      status: 'pending',
      evidenceUrls: ['https://example.com/evidence1.jpg', 'https://example.com/evidence2.pdf'],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('fileCopyrightDispute', () => {
    it('should create a copyright dispute', async () => {
      mockCopyrightMatchRepository.findById.mockResolvedValue(mockMatch);
      mockCopyrightDisputeRepository.create.mockResolvedValue(mockDispute);
      mockCopyrightMatchRepository.update.mockResolvedValue({ ...mockMatch, status: 'disputed' });

      const result = await videoService.fileCopyrightDispute(
        'match-123',
        'user-123',
        'Fair use',
        'This is educational content',
        ['https://example.com/evidence1.jpg', 'https://example.com/evidence2.pdf']
      );

      expect(result).toEqual(mockDispute);
      expect(mockCopyrightMatchRepository.findById).toHaveBeenCalledWith('match-123');
      expect(mockCopyrightDisputeRepository.create).toHaveBeenCalledWith({
        matchId: 'match-123',
        videoId: 'video-123',
        filerUserId: 'user-123',
        reason: 'Fair use',
        description: 'This is educational content',
        evidenceUrls: ['https://example.com/evidence1.jpg', 'https://example.com/evidence2.pdf'],
        status: 'pending'
      });
      expect(mockCopyrightMatchRepository.update).toHaveBeenCalledWith('match-123', {
        status: 'disputed'
      });
      expect(mockMetrics.copyrightDisputesOpenedTotal.inc).toHaveBeenCalled();
    });

    it('should throw an error when copyright match is not found', async () => {
      mockCopyrightMatchRepository.findById.mockResolvedValue(null);

      await expect(videoService.fileCopyrightDispute(
        'match-123',
        'user-123',
        'Fair use'
      )).rejects.toThrow('Copyright match not found: match-123');

      expect(mockCopyrightMatchRepository.findById).toHaveBeenCalledWith('match-123');
      expect(mockCopyrightDisputeRepository.create).not.toHaveBeenCalled();
    });

    it('should throw an error when CopyrightDisputeRepository is not initialized', async () => {
      (videoService as any).copyrightDisputeRepository = null;

      await expect(videoService.fileCopyrightDispute(
        'match-123',
        'user-123',
        'Fair use'
      )).rejects.toThrow('CopyrightDisputeRepository not initialized');

      expect(mockCopyrightMatchRepository.findById).not.toHaveBeenCalled();
    });
  });

  describe('getCopyrightDispute', () => {
    it('should get a copyright dispute by ID', async () => {
      mockCopyrightDisputeRepository.findById.mockResolvedValue(mockDispute);

      const result = await videoService.getCopyrightDispute('dispute-123');

      expect(result).toEqual(mockDispute);
      expect(mockCopyrightDisputeRepository.findById).toHaveBeenCalledWith('dispute-123');
    });

    it('should return null when copyright dispute is not found', async () => {
      mockCopyrightDisputeRepository.findById.mockResolvedValue(null);

      const result = await videoService.getCopyrightDispute('dispute-123');

      expect(result).toBeNull();
      expect(mockCopyrightDisputeRepository.findById).toHaveBeenCalledWith('dispute-123');
    });

    it('should throw an error when CopyrightDisputeRepository is not initialized', async () => {
      (videoService as any).copyrightDisputeRepository = null;

      await expect(videoService.getCopyrightDispute('dispute-123'))
        .rejects
        .toThrow('CopyrightDisputeRepository not initialized');
    });
  });

  describe('getCopyrightDisputesByVideo', () => {
    it('should get copyright disputes by video ID', async () => {
      const disputes = [mockDispute, { ...mockDispute, id: 'dispute-456' }];
      mockCopyrightDisputeRepository.findByVideoId.mockResolvedValue(disputes);

      const result = await videoService.getCopyrightDisputesByVideo('video-123');

      expect(result).toEqual(disputes);
      expect(mockCopyrightDisputeRepository.findByVideoId).toHaveBeenCalledWith('video-123');
    });

    it('should throw an error when CopyrightDisputeRepository is not initialized', async () => {
      (videoService as any).copyrightDisputeRepository = null;

      await expect(videoService.getCopyrightDisputesByVideo('video-123'))
        .rejects
        .toThrow('CopyrightDisputeRepository not initialized');
    });
  });

  describe('updateCopyrightDisputeStatus', () => {
    it('should update copyright dispute status', async () => {
      const updatedDispute = { ...mockDispute, status: 'resolved', resolution: 'Rights holder claim valid', resolvedAt: new Date() };
      mockCopyrightDisputeRepository.update.mockResolvedValue(updatedDispute);
      mockCopyrightMatchRepository.findById.mockResolvedValue(mockMatch);

      const result = await videoService.updateCopyrightDisputeStatus('dispute-123', 'resolved', 'Rights holder claim valid');

      expect(result).toEqual(updatedDispute);
      expect(mockCopyrightDisputeRepository.update).toHaveBeenCalledWith('dispute-123', {
        status: 'resolved',
        resolution: 'Rights holder claim valid',
        resolvedAt: expect.any(Date)
      });
    });

    it('should update copyright dispute status without resolution', async () => {
      const updatedDispute = { ...mockDispute, status: 'under_review' };
      mockCopyrightDisputeRepository.update.mockResolvedValue(updatedDispute);

      const result = await videoService.updateCopyrightDisputeStatus('dispute-123', 'under_review');

      expect(result).toEqual(updatedDispute);
      expect(mockCopyrightDisputeRepository.update).toHaveBeenCalledWith('dispute-123', {
        status: 'under_review'
      });
    });

    it('should throw an error when CopyrightDisputeRepository is not initialized', async () => {
      (videoService as any).copyrightDisputeRepository = null;

      await expect(videoService.updateCopyrightDisputeStatus('dispute-123', 'resolved'))
        .rejects
        .toThrow('CopyrightDisputeRepository not initialized');
    });
  });

  describe('resolveCopyrightDispute', () => {
    it('should resolve a copyright dispute', async () => {
      const updatedDispute = { ...mockDispute, status: 'resolved', resolution: 'Rights holder claim valid', resolvedAt: new Date() };
      mockCopyrightDisputeRepository.update.mockResolvedValue(updatedDispute);

      const result = await videoService.resolveCopyrightDispute('dispute-123', 'Rights holder claim valid');

      expect(result).toEqual(updatedDispute);
      expect(mockCopyrightDisputeRepository.update).toHaveBeenCalledWith('dispute-123', {
        status: 'resolved',
        resolution: 'Rights holder claim valid',
        resolvedAt: expect.any(Date)
      });
    });
  });

  describe('dismissCopyrightDispute', () => {
    it('should dismiss a copyright dispute', async () => {
      const updatedDispute = { ...mockDispute, status: 'dismissed', resolution: 'Fair use claim valid', resolvedAt: new Date() };
      mockCopyrightDisputeRepository.update.mockResolvedValue(updatedDispute);

      const result = await videoService.dismissCopyrightDispute('dispute-123', 'Fair use claim valid');

      expect(result).toEqual(updatedDispute);
      expect(mockCopyrightDisputeRepository.update).toHaveBeenCalledWith('dispute-123', {
        status: 'dismissed',
        resolution: 'Fair use claim valid',
        resolvedAt: expect.any(Date)
      });
    });
  });
});