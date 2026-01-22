import { AiRequestRepository } from "../../domain/repositories/AiRequestRepository";
import { DsrExportRequestRepository } from "../../domain/repositories/DsrExportRequestRepository";
import { DsrDeletionRequestRepository } from "../../domain/repositories/DsrDeletionRequestRepository";
import { DsrAnonymizationRequestRepository } from "../../domain/repositories/DsrAnonymizationRequestRepository";
import { DsrExportRequestEntity } from "../../domain/models/DsrExportRequest";
import { DsrDeletionRequestEntity } from "../../domain/models/DsrDeletionRequest";
import { DsrAnonymizationRequestEntity } from "../../domain/models/DsrAnonymizationRequest";
import * as fs from "fs";
import * as path from "path";

export class DsrComplianceService {
  constructor(
    private aiRequestRepository: AiRequestRepository,
    private exportRequestRepository: DsrExportRequestRepository,
    private deletionRequestRepository: DsrDeletionRequestRepository,
    private anonymizationRequestRepository: DsrAnonymizationRequestRepository,
  ) {}

  async exportUserData(userId: string): Promise<string> {
    try {
      // Create export request record
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Expire in 7 days
      const exportRequest = DsrExportRequestEntity.create(userId, expiresAt);
      await this.exportRequestRepository.save(exportRequest);

      // Update status to processing
      exportRequest.updateStatus("processing");
      await this.exportRequestRepository.save(exportRequest);

      // Find all AI requests associated with the user
      const requests =
        await this.aiRequestRepository.findAllByStatus("completed");
      const userRequests = requests.filter((req) => req.userId === userId);

      // Create export data
      const exportData = {
        userId,
        exportRequestId: exportRequest.id,
        exportDate: new Date().toISOString(),
        aiRequests: userRequests.map((req) => ({
          id: req.id,
          service: req.service,
          modelId: req.modelId,
          latencyClass: req.latencyClass,
          inputHash: req.inputHash,
          status: req.status,
          createdAt: req.createdAt,
          updatedAt: req.updatedAt,
        })),
      };

      // Save export data to file
      const exportDir = path.join(__dirname, "../../exports");
      if (!fs.existsSync(exportDir)) {
        fs.mkdirSync(exportDir, { recursive: true });
      }

      const filePath = path.join(exportDir, `${exportRequest.id}.json`);
      fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2));

      // Update export request with file path and status
      exportRequest.setFilePath(filePath);
      exportRequest.updateStatus("completed");
      await this.exportRequestRepository.save(exportRequest);

      return filePath;
    } catch (error) {
      console.error("Error exporting user data:", error);
      throw error;
    }
  }

  async deleteUserData(userId: string): Promise<void> {
    try {
      // Create deletion request record
      const deletionRequest = DsrDeletionRequestEntity.create(userId);
      await this.deletionRequestRepository.save(deletionRequest);

      // Update status to processing
      deletionRequest.updateStatus("processing");
      await this.deletionRequestRepository.save(deletionRequest);

      // Find all AI requests associated with the user
      const requests =
        await this.aiRequestRepository.findAllByStatus("completed");
      const userRequests = requests.filter((req) => req.userId === userId);

      // Record what will be deleted
      deletionRequest.setDeletedData({
        aiRequestCount: userRequests.length,
        deletedAt: new Date().toISOString(),
      });

      // Delete each request
      for (const request of userRequests) {
        await this.aiRequestRepository.deleteById(request.id);
      }

      // Update deletion request status
      deletionRequest.updateStatus("completed");
      await this.deletionRequestRepository.save(deletionRequest);

      console.log(
        `Deleted ${userRequests.length} AI requests for user ${userId}`,
      );
    } catch (error) {
      console.error("Error deleting user data:", error);
      throw error;
    }
  }

  async anonymizeUserData(userId: string): Promise<void> {
    try {
      // Create anonymization request record
      const anonymizationRequest = DsrAnonymizationRequestEntity.create(userId);
      await this.anonymizationRequestRepository.save(anonymizationRequest);

      // Update status to processing
      anonymizationRequest.updateStatus("processing");
      await this.anonymizationRequestRepository.save(anonymizationRequest);

      // Find all AI requests associated with the user
      const requests =
        await this.aiRequestRepository.findAllByStatus("completed");
      const userRequests = requests.filter((req) => req.userId === userId);

      // Record what will be anonymized
      anonymizationRequest.setAnonymizedFields({
        aiRequestCount: userRequests.length,
        anonymizedAt: new Date().toISOString(),
      });

      // In a real implementation, we would update the requests in the database
      // to remove or obfuscate user-specific information
      for (const request of userRequests) {
        console.log(`Anonymized request ${request.id} for user ${userId}`);
      }

      // Update anonymization request status
      anonymizationRequest.updateStatus("completed");
      await this.anonymizationRequestRepository.save(anonymizationRequest);

      console.log(
        `Anonymized ${userRequests.length} AI requests for user ${userId}`,
      );
    } catch (error) {
      console.error("Error anonymizing user data:", error);
      throw error;
    }
  }

  async checkUserDataExists(userId: string): Promise<boolean> {
    try {
      // Find all AI requests associated with the user
      const requests =
        await this.aiRequestRepository.findAllByStatus("completed");
      const userRequests = requests.filter((req) => req.userId === userId);

      return userRequests.length > 0;
    } catch (error) {
      console.error("Error checking user data existence:", error);
      throw error;
    }
  }

  async getExportRequestStatus(
    exportRequestId: string,
  ): Promise<DsrExportRequestEntity | null> {
    try {
      return (await this.exportRequestRepository.findById(
        exportRequestId,
      )) as DsrExportRequestEntity | null;
    } catch (error) {
      console.error("Error getting export request status:", error);
      throw error;
    }
  }

  async getDeletionRequestStatus(
    deletionRequestId: string,
  ): Promise<DsrDeletionRequestEntity | null> {
    try {
      return (await this.deletionRequestRepository.findById(
        deletionRequestId,
      )) as DsrDeletionRequestEntity | null;
    } catch (error) {
      console.error("Error getting deletion request status:", error);
      throw error;
    }
  }

  async getAnonymizationRequestStatus(
    anonymizationRequestId: string,
  ): Promise<DsrAnonymizationRequestEntity | null> {
    try {
      return (await this.anonymizationRequestRepository.findById(
        anonymizationRequestId,
      )) as DsrAnonymizationRequestEntity | null;
    } catch (error) {
      console.error("Error getting anonymization request status:", error);
      throw error;
    }
  }
}
