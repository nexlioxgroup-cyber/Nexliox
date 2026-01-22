import { VideoDataRetentionAdapter } from '../../src/infrastructure/data-retention/VideoDataRetentionAdapter';
import { PostgresVideoRepository } from '../../src/infrastructure/repositories/PostgresVideoRepository';
import { PostgresVideoViewRepository } from '../../src/infrastructure/repositories/PostgresVideoViewRepository';
import { PostgresTranscodingJobRepository } from '../../src/infrastructure/repositories/PostgresTranscodingJobRepository';
import { PostgresVideoFingerprintRepository } from '../../src/infrastructure/repositories/PostgresVideoFingerprintRepository';
import { PostgresCopyrightMatchRepository } from '../../src/infrastructure/repositories/PostgresCopyrightMatchRepository';
import { PostgresCopyrightDisputeRepository } from '../../src/infrastructure/repositories/PostgresCopyrightDisputeRepository';
import { PostgresGeoRestrictionRepository } from '../../src/infrastructure/repositories/PostgresGeoRestrictionRepository';

// Mock repository implementations
class MockVideoRepository implements Partial<PostgresVideoRepository> {
  async deleteVideosOlderThan(cutoffDate: Date): Promise<number> {
    return 5;
  }

  async anonymizeVideosOlderThan(cutoffDate: Date): Promise<number> {
    return 3;
  }

  async archiveVideosOlderThan(cutoffDate: Date): Promise<number> {
    return 2;
  }
}

class MockVideoViewRepository implements Partial<PostgresVideoViewRepository> {
  async deleteViewsOlderThan(cutoffDate: Date): Promise<number> {
    return 10;
  }
}

class MockTranscodingJobRepository implements Partial<PostgresTranscodingJobRepository> {
  async deleteJobsOlderThan(cutoffDate: Date): Promise<number> {
    return 7;
  }
}

class MockVideoFingerprintRepository implements Partial<PostgresVideoFingerprintRepository> {
  async deleteFingerprintsOlderThan(cutoffDate: Date): Promise<number> {
    return 4;
  }
}

class MockCopyrightMatchRepository implements Partial<PostgresCopyrightMatchRepository> {
  async deleteMatchesOlderThan(cutoffDate: Date): Promise<number> {
    return 6;
  }
}

class MockCopyrightDisputeRepository implements Partial<PostgresCopyrightDisputeRepository> {
  async deleteDisputesOlderThan(cutoffDate: Date): Promise<number> {
    return 2;
  }
  
  async findPendingDisputes(): Promise<any[]> {
    return [];
  }
}

class MockGeoRestrictionRepository implements Partial<PostgresGeoRestrictionRepository> {
  async deleteRestrictionsOlderThan(cutoffDate: Date): Promise<number> {
    return 3;
  }
}

describe('VideoDataRetentionAdapter', () => {
  let videoDataRetentionAdapter: VideoDataRetentionAdapter;
  let mockVideoRepository: MockVideoRepository;
  let mockVideoViewRepository: MockVideoViewRepository;
  let mockTranscodingJobRepository: MockTranscodingJobRepository;
  let mockVideoFingerprintRepository: MockVideoFingerprintRepository;
  let mockCopyrightMatchRepository: MockCopyrightMatchRepository;
  let mockCopyrightDisputeRepository: MockCopyrightDisputeRepository;
  let mockGeoRestrictionRepository: MockGeoRestrictionRepository;

  beforeEach(() => {
    mockVideoRepository = new MockVideoRepository();
    mockVideoViewRepository = new MockVideoViewRepository();
    mockTranscodingJobRepository = new MockTranscodingJobRepository();
    mockVideoFingerprintRepository = new MockVideoFingerprintRepository();
    mockCopyrightMatchRepository = new MockCopyrightMatchRepository();
    mockCopyrightDisputeRepository = new MockCopyrightDisputeRepository();
    mockGeoRestrictionRepository = new MockGeoRestrictionRepository();

    videoDataRetentionAdapter = new VideoDataRetentionAdapter(
      mockVideoRepository as any,
      mockVideoViewRepository as any,
      mockTranscodingJobRepository as any,
      mockVideoFingerprintRepository as any,
      mockCopyrightMatchRepository as any,
      mockCopyrightDisputeRepository as any,
      mockGeoRestrictionRepository as any
    );
  });

  describe('deleteDataOlderThan', () => {
    const cutoffDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

    it('should delete video views older than cutoff date', async () => {
      const result = await videoDataRetentionAdapter.deleteDataOlderThan('video_views', cutoffDate);
      expect(result).toBe(10);
    });

    it('should delete transcoding jobs older than cutoff date', async () => {
      const result = await videoDataRetentionAdapter.deleteDataOlderThan('transcoding_jobs', cutoffDate);
      expect(result).toBe(7);
    });

    it('should delete video fingerprints older than cutoff date', async () => {
      const result = await videoDataRetentionAdapter.deleteDataOlderThan('video_fingerprints', cutoffDate);
      expect(result).toBe(4);
    });

    it('should delete copyright matches older than cutoff date', async () => {
      const result = await videoDataRetentionAdapter.deleteDataOlderThan('copyright_matches', cutoffDate);
      expect(result).toBe(6);
    });

    it('should delete copyright disputes older than cutoff date', async () => {
      const result = await videoDataRetentionAdapter.deleteDataOlderThan('copyright_disputes', cutoffDate);
      expect(result).toBe(2);
    });

    it('should delete geo restrictions older than cutoff date', async () => {
      const result = await videoDataRetentionAdapter.deleteDataOlderThan('geo_restrictions', cutoffDate);
      expect(result).toBe(3);
    });

    it('should return 0 for unknown data types', async () => {
      const result = await videoDataRetentionAdapter.deleteDataOlderThan('unknown_type', cutoffDate);
      expect(result).toBe(0);
    });
  });

  describe('anonymizeDataOlderThan', () => {
    const cutoffDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000); // 1 year ago

    it('should anonymize videos older than cutoff date', async () => {
      const result = await videoDataRetentionAdapter.anonymizeDataOlderThan('videos', cutoffDate);
      expect(result).toBe(3);
    });

    it('should return 0 for unknown data types', async () => {
      const result = await videoDataRetentionAdapter.anonymizeDataOlderThan('unknown_type', cutoffDate);
      expect(result).toBe(0);
    });
  });

  describe('archiveDataOlderThan', () => {
    const cutoffDate = new Date(Date.now() - 1825 * 24 * 60 * 60 * 1000); // 5 years ago

    it('should archive videos older than cutoff date', async () => {
      const result = await videoDataRetentionAdapter.archiveDataOlderThan('videos', cutoffDate);
      expect(result).toBe(2);
    });

    it('should return 0 for unknown data types', async () => {
      const result = await videoDataRetentionAdapter.archiveDataOlderThan('unknown_type', cutoffDate);
      expect(result).toBe(0);
    });
  });
});