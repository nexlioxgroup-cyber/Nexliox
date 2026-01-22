// Define the DataRetentionAdapter interface locally to avoid cross-package imports
interface DataRetentionAdapter {
  deleteDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
  anonymizeDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
  archiveDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
}

import { PostgresVideoRepository } from '../repositories/PostgresVideoRepository';
import { PostgresVideoViewRepository } from '../repositories/PostgresVideoViewRepository';
import { PostgresTranscodingJobRepository } from '../repositories/PostgresTranscodingJobRepository';
import { PostgresVideoFingerprintRepository } from '../repositories/PostgresVideoFingerprintRepository';
import { PostgresCopyrightMatchRepository } from '../repositories/PostgresCopyrightMatchRepository';
import { PostgresCopyrightDisputeRepository } from '../repositories/PostgresCopyrightDisputeRepository';
import { PostgresGeoRestrictionRepository } from '../repositories/PostgresGeoRestrictionRepository';

export class VideoDataRetentionAdapter implements DataRetentionAdapter {
  constructor(
    private videoRepository: PostgresVideoRepository,
    private videoViewRepository: PostgresVideoViewRepository,
    private transcodingJobRepository: PostgresTranscodingJobRepository,
    private videoFingerprintRepository: PostgresVideoFingerprintRepository,
    private copyrightMatchRepository: PostgresCopyrightMatchRepository,
    private copyrightDisputeRepository: PostgresCopyrightDisputeRepository,
    private geoRestrictionRepository: PostgresGeoRestrictionRepository
  ) {}

  async deleteDataOlderThan(dataType: string, cutoffDate: Date): Promise<number> {
    switch (dataType) {
      case 'video_views':
        // Delete video views older than cutoff date
        return await this.videoViewRepository.deleteViewsOlderThan(cutoffDate);
        
      case 'transcoding_jobs':
        // Delete completed transcoding jobs older than cutoff date
        return await this.transcodingJobRepository.deleteJobsOlderThan(cutoffDate);
        
      case 'video_fingerprints':
        // Delete video fingerprints older than cutoff date
        return await this.videoFingerprintRepository.deleteFingerprintsOlderThan(cutoffDate);
        
      case 'copyright_matches':
        // Delete copyright matches older than cutoff date
        return await this.copyrightMatchRepository.deleteMatchesOlderThan(cutoffDate);
        
      case 'copyright_disputes':
        // Delete resolved copyright disputes older than cutoff date
        return await this.copyrightDisputeRepository.deleteDisputesOlderThan(cutoffDate);
        
      case 'geo_restrictions':
        // Delete geo restrictions older than cutoff date
        return await this.geoRestrictionRepository.deleteRestrictionsOlderThan(cutoffDate);
        
      default:
        console.warn(`Unknown data type for deletion: ${dataType}`);
        return 0;
    }
  }

  async anonymizeDataOlderThan(dataType: string, cutoffDate: Date): Promise<number> {
    switch (dataType) {
      case 'videos':
        // Anonymize deleted videos older than cutoff date
        return await this.videoRepository.anonymizeVideosOlderThan(cutoffDate);
        
      default:
        console.warn(`Unknown data type for anonymization: ${dataType}`);
        return 0;
    }
  }

  async archiveDataOlderThan(dataType: string, cutoffDate: Date): Promise<number> {
    switch (dataType) {
      case 'videos':
        // Archive videos older than cutoff date
        return await this.videoRepository.archiveVideosOlderThan(cutoffDate);
        
      default:
        console.warn(`Unknown data type for archiving: ${dataType}`);
        return 0;
    }
  }
}