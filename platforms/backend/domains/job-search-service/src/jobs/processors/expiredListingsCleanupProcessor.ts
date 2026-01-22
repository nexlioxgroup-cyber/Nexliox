/**
 * Expired Listings Cleanup Processor
 * 
 * Handles cleanup of expired job listings:
 * - Identify and archive expired listings
 * - Notify applicants of closed positions
 * - Update search indexes
 * - Generate cleanup reports
 */

import { Job } from 'bullmq';
import { ExpiredListingsCleanupData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Expired listing info
interface ExpiredListing {
  id: string;
  title: string;
  company: string;
  expiredAt: Date;
  applicantCount: number;
  applicantIds: string[];
}

// Cleanup result
interface CleanupResult {
  expiredCount: number;
  archivedCount: number;
  notifiedApplicants: number;
  searchIndexUpdated: boolean;
  errors: string[];
}

// Search service for index updates
class SearchIndexService {
  async removeFromIndex(listingIds: string[]): Promise<boolean> {
    try {
      // In production, call Elasticsearch/Algolia to remove expired listings
      logger.info(`Removed ${listingIds.length} listings from search index`);
      return true;
    } catch (error) {
      logger.error('Failed to update search index', { error });
      return false;
    }
  }

  async refreshIndex(): Promise<void> {
    logger.info('Refreshed search index');
  }
}

// Notification service
class ApplicantNotificationService {
  async notifyListingExpired(
    applicantIds: string[],
    listing: ExpiredListing
  ): Promise<number> {
    let notified = 0;

    for (const applicantId of applicantIds) {
      try {
        await this.sendNotification(applicantId, listing);
        notified++;
      } catch (error) {
        logger.warn(`Failed to notify applicant ${applicantId}`, { error });
      }
    }

    return notified;
  }

  private async sendNotification(
    applicantId: string,
    listing: ExpiredListing
  ): Promise<void> {
    // In production, send actual notification
    logger.debug('Sent listing expired notification', {
      applicantId,
      listingId: listing.id,
    });
  }
}

// Job listing repository
interface JobListingRepository {
  getExpiredListings(olderThanDays: number): Promise<ExpiredListing[]>;
  archiveListings(listingIds: string[]): Promise<number>;
  deleteListings(listingIds: string[]): Promise<number>;
  markListingsAsExpired(listingIds: string[]): Promise<void>;
  getCleanupStats(): Promise<{
    totalListings: number;
    activeListings: number;
    expiredListings: number;
    archivedListings: number;
  }>;
}

class JobListingRepositoryImpl implements JobListingRepository {
  async getExpiredListings(olderThanDays: number): Promise<ExpiredListing[]> {
    const cutoffDate = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);

    // In production, query database:
    // SELECT * FROM job_listings 
    // WHERE expires_at < NOW() AND status = 'active'
    // AND expires_at > cutoffDate

    logger.info(`Fetching listings expired more than ${olderThanDays} days ago`);

    // Mock response
    return [
      {
        id: 'listing-001',
        title: 'Senior Developer',
        company: 'Tech Corp',
        expiredAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
        applicantCount: 15,
        applicantIds: ['user-1', 'user-2', 'user-3'],
      },
      {
        id: 'listing-002',
        title: 'Product Manager',
        company: 'StartupXYZ',
        expiredAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
        applicantCount: 8,
        applicantIds: ['user-4', 'user-5'],
      },
    ];
  }

  async archiveListings(listingIds: string[]): Promise<number> {
    // In production:
    // 1. Move listing data to archive table
    // 2. Update status to 'archived'
    // 3. Remove from active listings

    logger.info(`Archived ${listingIds.length} listings`, { listingIds });
    return listingIds.length;
  }

  async deleteListings(listingIds: string[]): Promise<number> {
    // Permanent deletion (after archive retention period)
    logger.info(`Deleted ${listingIds.length} listings`, { listingIds });
    return listingIds.length;
  }

  async markListingsAsExpired(listingIds: string[]): Promise<void> {
    logger.info(`Marked ${listingIds.length} listings as expired`);
  }

  async getCleanupStats(): Promise<{
    totalListings: number;
    activeListings: number;
    expiredListings: number;
    archivedListings: number;
  }> {
    return {
      totalListings: 10000,
      activeListings: 8500,
      expiredListings: 500,
      archivedListings: 1000,
    };
  }
}

// Cleanup service
class CleanupService {
  private repository: JobListingRepository;
  private searchService: SearchIndexService;
  private notificationService: ApplicantNotificationService;

  constructor() {
    this.repository = new JobListingRepositoryImpl();
    this.searchService = new SearchIndexService();
    this.notificationService = new ApplicantNotificationService();
  }

  async cleanup(
    olderThanDays: number,
    archiveExpired: boolean,
    notifyApplicants: boolean
  ): Promise<CleanupResult> {
    const errors: string[] = [];
    let archivedCount = 0;
    let notifiedApplicants = 0;

    try {
      // 1. Get expired listings
      const expiredListings = await this.repository.getExpiredListings(olderThanDays);
      
      if (expiredListings.length === 0) {
        logger.info('No expired listings found');
        return {
          expiredCount: 0,
          archivedCount: 0,
          notifiedApplicants: 0,
          searchIndexUpdated: true,
          errors: [],
        };
      }

      logger.info(`Found ${expiredListings.length} expired listings to process`);

      // 2. Mark as expired first
      const listingIds = expiredListings.map(l => l.id);
      await this.repository.markListingsAsExpired(listingIds);

      // 3. Notify applicants
      if (notifyApplicants) {
        for (const listing of expiredListings) {
          if (listing.applicantIds.length > 0) {
            const count = await this.notificationService.notifyListingExpired(
              listing.applicantIds,
              listing
            );
            notifiedApplicants += count;
          }
        }
      }

      // 4. Archive listings
      if (archiveExpired) {
        archivedCount = await this.repository.archiveListings(listingIds);
      }

      // 5. Update search index
      const searchUpdated = await this.searchService.removeFromIndex(listingIds);
      if (searchUpdated) {
        await this.searchService.refreshIndex();
      } else {
        errors.push('Failed to update search index');
      }

      return {
        expiredCount: expiredListings.length,
        archivedCount,
        notifiedApplicants,
        searchIndexUpdated: searchUpdated,
        errors,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.push(errorMessage);

      return {
        expiredCount: 0,
        archivedCount,
        notifiedApplicants,
        searchIndexUpdated: false,
        errors,
      };
    }
  }
}

// Processor function
export async function processExpiredListingsCleanupJob(
  job: Job<ExpiredListingsCleanupData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { olderThanDays, archiveExpired, notifyApplicants } = job.data;

  logger.info('Processing expired listings cleanup job', {
    olderThanDays,
    archiveExpired,
    notifyApplicants,
  });

  const cleanupService = new CleanupService();

  try {
    await job.updateProgress(10);

    const result = await cleanupService.cleanup(
      olderThanDays,
      archiveExpired,
      notifyApplicants
    );

    await job.updateProgress(100);

    const duration = Date.now() - startTime;

    if (result.errors.length > 0) {
      logger.warn('Expired listings cleanup completed with errors', {
        ...result,
        duration,
      });
    } else {
      logger.info('Expired listings cleanup completed', {
        ...result,
        duration,
      });
    }

    return {
      success: result.errors.length === 0,
      data: result as unknown as Record<string, unknown>,
      error: result.errors.length > 0 ? result.errors.join('; ') : undefined,
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Expired listings cleanup failed', {
      error: errorMessage,
      duration,
    });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processExpiredListingsCleanupJob;
