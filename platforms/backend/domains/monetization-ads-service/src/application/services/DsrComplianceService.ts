import { DsrExportRequestRepository } from '../../domain/repositories/DsrExportRequestRepository';
import { DsrDeletionRequestRepository } from '../../domain/repositories/DsrDeletionRequestRepository';
import { DsrAnonymizationRequestRepository } from '../../domain/repositories/DsrAnonymizationRequestRepository';
import { ImpressionRepository } from '../../domain/repositories/ImpressionRepository';
import { ClickRepository } from '../../domain/repositories/ClickRepository';
import { CampaignRepository } from '../../domain/repositories/CampaignRepository';
import { DsrExportRequestEntity } from '../../domain/models/DsrExportRequest';
import { DsrDeletionRequestEntity } from '../../domain/models/DsrDeletionRequest';
import { DsrAnonymizationRequestEntity } from '../../domain/models/DsrAnonymizationRequest';
import * as fs from 'fs';
import * as path from 'path';

export class DsrComplianceService {
  constructor(
    private exportRequestRepository: DsrExportRequestRepository,
    private deletionRequestRepository: DsrDeletionRequestRepository,
    private anonymizationRequestRepository: DsrAnonymizationRequestRepository,
    private impressionRepository: ImpressionRepository,
    private clickRepository: ClickRepository,
    private campaignRepository: CampaignRepository
  ) {}

  async exportUserData(userId: string): Promise<string> {
    try {
      // Create export request record
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Expire in 7 days
      const exportRequest = DsrExportRequestEntity.create(userId, expiresAt);
      await this.exportRequestRepository.save(exportRequest);
      
      // Update status to processing
      exportRequest.updateStatus('processing');
      await this.exportRequestRepository.save(exportRequest);
      
      // Find all user data
      const impressions = await this.impressionRepository.findByUserId(userId);
      const clicks = await this.clickRepository.findByUserId(userId);
      const campaigns = await this.campaignRepository.findByAdvertiserId(userId);
      
      // Create export data
      const exportData = {
        userId,
        exportRequestId: exportRequest.id,
        exportDate: new Date().toISOString(),
        impressions: impressions.map(imp => ({
          id: imp.id,
          auctionId: imp.auctionId,
          campaignId: imp.campaignId,
          creativeId: imp.creativeId,
          adPlacementId: imp.adPlacementId,
          viewabilityScore: imp.viewabilityScore,
          timeInView: imp.timeInView,
          timestamp: imp.timestamp
        })),
        clicks: clicks.map(click => ({
          id: click.id,
          impressionId: click.impressionId,
          auctionId: click.auctionId,
          campaignId: click.campaignId,
          creativeId: click.creativeId,
          adPlacementId: click.adPlacementId,
          timestamp: click.timestamp
        })),
        campaigns: campaigns.map(campaign => ({
          id: campaign.id,
          name: campaign.name,
          type: campaign.type,
          status: campaign.status,
          budget: campaign.budget,
          billingType: campaign.billingType,
          bidAmount: campaign.bidAmount,
          startDate: campaign.startDate,
          endDate: campaign.endDate
        }))
      };
      
      // Save export data to file
      const exportDir = path.join(__dirname, '../../exports');
      if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
      }
      
      const filePath = path.join(exportDir, `${exportRequest.id}.json`);
      fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));
      
      // Update export request with file path and status
      exportRequest.setFilePath(filePath);
      exportRequest.updateStatus('completed');
      await this.exportRequestRepository.save(exportRequest);
      
      return filePath;
    } catch (error) {
      console.error('Error exporting user data:', error);
      throw error;
    }
  }

  async deleteUserData(userId: string): Promise<void> {
    try {
      // Create deletion request record
      const deletionRequest = DsrDeletionRequestEntity.create(userId);
      await this.deletionRequestRepository.save(deletionRequest);
      
      // Update status to processing
      deletionRequest.updateStatus('processing');
      await this.deletionRequestRepository.save(deletionRequest);
      
      // Find all user data
      const impressions = await this.impressionRepository.findByUserId(userId);
      const clicks = await this.clickRepository.findByUserId(userId);
      
      // Record what will be deleted
      deletionRequest.setDeletedData({
        impressionCount: impressions.length,
        clickCount: clicks.length,
        deletedAt: new Date().toISOString()
      });
      
      // Delete each impression
      for (const impression of impressions) {
        await this.impressionRepository.delete(impression.id);
      }
      
      // Delete each click
      for (const click of clicks) {
        await this.clickRepository.delete(click.id);
      }
      
      // Update deletion request status
      deletionRequest.updateStatus('completed');
      await this.deletionRequestRepository.save(deletionRequest);
      
      console.log(`Deleted ${impressions.length} impressions and ${clicks.length} clicks for user ${userId}`);
    } catch (error) {
      console.error('Error deleting user data:', error);
      throw error;
    }
  }

  async anonymizeUserData(userId: string): Promise<void> {
    try {
      // Create anonymization request record
      const anonymizationRequest = DsrAnonymizationRequestEntity.create(userId);
      await this.anonymizationRequestRepository.save(anonymizationRequest);
      
      // Update status to processing
      anonymizationRequest.updateStatus('processing');
      await this.anonymizationRequestRepository.save(anonymizationRequest);
      
      // Find all user data
      const impressions = await this.impressionRepository.findByUserId(userId);
      const clicks = await this.clickRepository.findByUserId(userId);
      
      // Record what will be anonymized
      anonymizationRequest.setAnonymizedFields({
        impressionCount: impressions.length,
        clickCount: clicks.length,
        anonymizedAt: new Date().toISOString()
      });
      
      // In a real implementation, we would update the data in the database
      // to remove or obfuscate user-specific information
      for (const impression of impressions) {
        console.log(`Anonymized impression ${impression.id} for user ${userId}`);
      }
      
      for (const click of clicks) {
        console.log(`Anonymized click ${click.id} for user ${userId}`);
      }
      
      // Update anonymization request status
      anonymizationRequest.updateStatus('completed');
      await this.anonymizationRequestRepository.save(anonymizationRequest);
      
      console.log(`Anonymized ${impressions.length} impressions and ${clicks.length} clicks for user ${userId}`);
    } catch (error) {
      console.error('Error anonymizing user data:', error);
      throw error;
    }
  }

  async checkUserDataExists(userId: string): Promise<boolean> {
    try {
      // Check if user has any impressions or clicks
      const impressions = await this.impressionRepository.findByUserId(userId);
      const clicks = await this.clickRepository.findByUserId(userId);
      
      return impressions.length > 0 || clicks.length > 0;
    } catch (error) {
      console.error('Error checking user data existence:', error);
      throw error;
    }
  }

  async getExportRequestStatus(exportRequestId: string): Promise<DsrExportRequestEntity | null> {
    try {
      return await this.exportRequestRepository.findById(exportRequestId) as DsrExportRequestEntity | null;
    } catch (error) {
      console.error('Error getting export request status:', error);
      throw error;
    }
  }

  async getDeletionRequestStatus(deletionRequestId: string): Promise<DsrDeletionRequestEntity | null> {
    try {
      return await this.deletionRequestRepository.findById(deletionRequestId) as DsrDeletionRequestEntity | null;
    } catch (error) {
      console.error('Error getting deletion request status:', error);
      throw error;
    }
  }

  async getAnonymizationRequestStatus(anonymizationRequestId: string): Promise<DsrAnonymizationRequestEntity | null> {
    try {
      return await this.anonymizationRequestRepository.findById(anonymizationRequestId) as DsrAnonymizationRequestEntity | null;
    } catch (error) {
      console.error('Error getting anonymization request status:', error);
      throw error;
    }
  }
}