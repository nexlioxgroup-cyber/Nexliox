import { AssetJobService } from '../application/services/AssetJobService';
import { AssetService } from '../application/services/AssetService';
import { AssetJob, JobType, JobStatus } from '../domain/models';
import logger from '../infrastructure/observability/logging';

export class LicenseCheckerJob {
  private intervalId: NodeJS.Timeout | null = null;
  private readonly CHECK_INTERVAL = 60000; // 1 minute

  constructor(
    private assetJobService: AssetJobService,
    private assetService: AssetService
  ) {}

  async processPendingLicenseChecks(): Promise<void> {
    try {
      // Get all pending license check jobs
      const pendingJobs = await this.assetJobService.getJobsByStatus(JobStatus.PENDING);
      const licenseCheckJobs = pendingJobs.filter(job => job.jobType === JobType.LICENSE_CHECK);
      
      logger.info(`Found ${licenseCheckJobs.length} pending license check jobs`);
      
      // Process each job
      for (const job of licenseCheckJobs) {
        try {
          // Start the job
          await this.assetJobService.startJob(job.id);
          
          // Get the asset associated with this job
          // In a real implementation, we would extract the asset ID from the job data
          // For now, we'll simulate the license checking process
          const licenseCheckResult = await this.checkAssetLicense(job.id);
          
          if (licenseCheckResult.valid) {
            // License is valid, complete the job
            await this.assetJobService.completeJob(job.id);
            logger.info(`License check job ${job.id} completed successfully`);
          } else {
            // License is invalid, fail the job
            await this.assetJobService.failJob(job.id);
            logger.warn(`License check job ${job.id} failed: ${licenseCheckResult.reason}`);
          }
        } catch (error) {
          logger.error(`Error processing license check job ${job.id}:`, error);
          try {
            await this.assetJobService.failJob(job.id);
          } catch (failError) {
            logger.error(`Error failing license check job ${job.id}:`, failError);
          }
        }
      }
    } catch (error) {
      logger.error('Error processing pending license checks:', error);
    }
  }

  private async checkAssetLicense(jobId: string): Promise<{ valid: boolean; reason?: string }> {
    // In a real implementation, this would check the actual license information
    try {
      // Get the job to extract asset ID from job data
      const job = await this.assetJobService.getJobById(jobId);
      
      if (!job || !job.jobData || !job.jobData.assetId) {
        return { valid: false, reason: 'Invalid job data: missing asset ID' };
      }
      
      const assetId = job.jobData.assetId;
      
      // Get the asset from the asset service
      const asset = await this.assetService.getAssetById(assetId);
      
      if (!asset) {
        return { valid: false, reason: `Asset not found: ${assetId}` };
      }
      
      // Check the license information in the asset.licenseInfo field
      if (!asset.licenseInfo) {
        return { valid: false, reason: 'Asset has no license information' };
      }
      
      // Verify region-based restrictions
      // In a real implementation, we would check the user's region against the license regions
      const userRegion = process.env.USER_REGION || 'global';
      const allowedRegions = asset.licenseInfo.allowedRegions || ['global'];
      
      if (!allowedRegions.includes(userRegion) && !allowedRegions.includes('global')) {
        return { valid: false, reason: `License not valid in region: ${userRegion}` };
      }
      
      // Check license expiration
      if (asset.licenseInfo.expirationDate) {
        const expirationDate = new Date(asset.licenseInfo.expirationDate);
        const now = new Date();
        
        if (expirationDate < now) {
          return { valid: false, reason: 'License has expired' };
        }
      }
      
      // Check license status
      if (asset.licenseInfo.status !== 'approved' && asset.licenseInfo.status !== 'active') {
        return { valid: false, reason: `License status is ${asset.licenseInfo.status}` };
      }
      
      // Update job result with license information
      const updatedJob = await this.assetJobService.updateJob({
        ...job,
        result: {
          licenseStatus: 'valid',
          checkedAt: new Date().toISOString(),
          assetId: asset.id,
          licenseInfo: asset.licenseInfo
        }
      });
      
      return { valid: true };
    } catch (error: any) {
      return { valid: false, reason: `Error checking license: ${error.message || error}` };
    }
  }

  start(): void {
    if (this.intervalId) {
      logger.warn('LicenseCheckerJob is already running');
      return;
    }
    
    logger.info('Starting LicenseCheckerJob');
    this.intervalId = setInterval(() => {
      this.processPendingLicenseChecks().catch(error => {
        logger.error('Error in LicenseCheckerJob interval:', error);
      });
    }, this.CHECK_INTERVAL);
  }

  stop(): void {
    if (this.intervalId) {
      logger.info('Stopping LicenseCheckerJob');
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}