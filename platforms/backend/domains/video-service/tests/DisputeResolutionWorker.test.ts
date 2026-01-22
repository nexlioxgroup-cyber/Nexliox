import { DisputeResolutionWorker } from '../src/background-jobs/DisputeResolutionWorker';
import { VideoService } from '../src/application/services/VideoService';
import { CopyrightDisputeRepository } from '../src/domain/repositories/CopyrightDisputeRepository';
import { CopyrightMatchRepository } from '../src/domain/repositories/CopyrightMatchRepository';
import { CopyrightDispute } from '../src/domain/models/CopyrightDispute';
import { CopyrightMatch } from '../src/domain/models/CopyrightMatch';

// Mock implementations
const mockVideoService = {} as VideoService;
const mockCopyrightDisputeRepository = {
  findPendingDisputes: jest.fn(),
  findByStatus: jest.fn(),
  update: jest.fn()
} as unknown as CopyrightDisputeRepository;
const mockCopyrightMatchRepository = {
  findById: jest.fn()
} as unknown as CopyrightMatchRepository;

describe('DisputeResolutionWorker', () => {
  let disputeResolutionWorker: DisputeResolutionWorker;
  let mockDispute: CopyrightDispute;
  let mockMatch: CopyrightMatch;

  beforeEach(() => {
    disputeResolutionWorker = new DisputeResolutionWorker(
      mockVideoService,
      mockCopyrightDisputeRepository,
      mockCopyrightMatchRepository
    );
    
    mockDispute = {
      id: 'test-dispute-id',
      matchId: 'test-match-id',
      videoId: 'test-video-id',
      filerUserId: 'test-user-id',
      reason: 'misidentification',
      description: 'Test dispute description',
      status: 'pending',
      evidenceUrls: ['https://example.com/evidence1.jpg', 'https://example.com/evidence2.jpg'],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    mockMatch = {
      id: 'test-match-id',
      videoId: 'test-video-id',
      referenceId: 'reference-video-id',
      matchScore: 0.95,
      policy: {
        id: 'test-policy-id',
        referenceId: 'reference-video-id',
        action: 'track',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      status: 'disputed',
      startTime: 0,
      endTime: 100,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
    if (disputeResolutionWorker['resolutionInterval']) {
      disputeResolutionWorker.stop();
    }
  });

  describe('getCopyrightMatchForDispute', () => {
    it('should retrieve copyright match for a dispute', async () => {
      // Setup
      (mockCopyrightMatchRepository.findById as jest.Mock).mockResolvedValue(mockMatch);

      // Execute
      const result = await (disputeResolutionWorker as any).getCopyrightMatchForDispute('test-match-id');

      // Assert
      expect(mockCopyrightMatchRepository.findById).toHaveBeenCalledWith('test-match-id');
      expect(result).toEqual(mockMatch);
    });

    it('should handle error when retrieving copyright match', async () => {
      // Setup
      (mockCopyrightMatchRepository.findById as jest.Mock).mockRejectedValue(new Error('Database error'));

      // Execute
      const result = await (disputeResolutionWorker as any).getCopyrightMatchForDispute('test-match-id');

      // Assert
      expect(mockCopyrightMatchRepository.findById).toHaveBeenCalledWith('test-match-id');
      expect(result).toBeNull();
    });
  });

  describe('isRepeatFiler', () => {
    it('should check if user is a repeat filer with no recent disputes', async () => {
      // Setup
      (mockCopyrightDisputeRepository.findByStatus as jest.Mock).mockResolvedValue([]);

      // Execute
      const result = await (disputeResolutionWorker as any).isRepeatFiler('test-user-id');

      // Assert
      expect(mockCopyrightDisputeRepository.findByStatus).toHaveBeenCalledWith('resolved');
      expect(result).toBe(false);
    });

    it('should check if user is a repeat filer with many recent disputes', async () => {
      // Setup
      const recentDisputes = Array(5).fill({
        filerUserId: 'test-user-id',
        createdAt: new Date()
      });
      (mockCopyrightDisputeRepository.findByStatus as jest.Mock).mockResolvedValue(recentDisputes);

      // Execute
      const result = await (disputeResolutionWorker as any).isRepeatFiler('test-user-id');

      // Assert
      expect(mockCopyrightDisputeRepository.findByStatus).toHaveBeenCalledWith('resolved');
      expect(result).toBe(true);
    });
  });

  describe('processDispute', () => {
    it('should process a dispute with misidentification reason and low match score', async () => {
      // Setup
      const disputeWithLowScore = { ...mockDispute, reason: 'misidentification' };
      const matchWithLowScore = { ...mockMatch, matchScore: 0.8 };
      
      (mockCopyrightMatchRepository.findById as jest.Mock).mockResolvedValue(matchWithLowScore);
      (mockCopyrightDisputeRepository.update as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await (disputeResolutionWorker as any).processDispute(disputeWithLowScore);

      // Assert
      expect(mockCopyrightMatchRepository.findById).toHaveBeenCalledWith('test-match-id');
      expect(mockCopyrightDisputeRepository.update).toHaveBeenCalledWith(
        'test-dispute-id',
        expect.objectContaining({
          status: 'resolved',
          resolution: 'Misidentification confirmed'
        })
      );
    });

    it('should process a dispute with fair use reason', async () => {
      // Setup
      const disputeWithFairUse = { ...mockDispute, reason: 'fair_use' };
      
      (mockCopyrightMatchRepository.findById as jest.Mock).mockResolvedValue(mockMatch);
      (mockCopyrightDisputeRepository.update as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await (disputeResolutionWorker as any).processDispute(disputeWithFairUse);

      // Assert
      expect(mockCopyrightMatchRepository.findById).toHaveBeenCalledWith('test-match-id');
      expect(mockCopyrightDisputeRepository.update).toHaveBeenCalledWith(
        'test-dispute-id',
        expect.objectContaining({
          status: 'dismissed',
          resolution: 'Fair use claim validated'
        })
      );
    });

    it('should process a dispute with strong evidence', async () => {
      // Setup
      const disputeWithStrongEvidence = { 
        ...mockDispute, 
        reason: 'copyright_infringement',
        evidenceUrls: Array(3).fill('https://example.com/evidence.jpg')
      };
      
      (mockCopyrightMatchRepository.findById as jest.Mock).mockResolvedValue(mockMatch);
      (mockCopyrightDisputeRepository.update as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await (disputeResolutionWorker as any).processDispute(disputeWithStrongEvidence);

      // Assert
      expect(mockCopyrightMatchRepository.findById).toHaveBeenCalledWith('test-match-id');
      expect(mockCopyrightDisputeRepository.update).toHaveBeenCalledWith(
        'test-dispute-id',
        expect.objectContaining({
          status: 'resolved',
          resolution: 'Strong evidence supports claim'
        })
      );
    });

    it('should escalate a dispute with evidence requiring manual review', async () => {
      // Setup
      const disputeWithEvidence = { 
        ...mockDispute, 
        reason: 'copyright_infringement',
        evidenceUrls: ['https://example.com/evidence.jpg'] 
      };
      
      (mockCopyrightMatchRepository.findById as jest.Mock).mockResolvedValue(mockMatch);
      (mockCopyrightDisputeRepository.update as jest.Mock).mockResolvedValue(undefined);

      // Execute
      await (disputeResolutionWorker as any).processDispute(disputeWithEvidence);

      // Assert
      expect(mockCopyrightMatchRepository.findById).toHaveBeenCalledWith('test-match-id');
      expect(mockCopyrightDisputeRepository.update).toHaveBeenCalledWith(
        'test-dispute-id',
        expect.objectContaining({
          status: 'escalated',
          resolution: 'Evidence requires manual review'
        })
      );
    });
  });
});