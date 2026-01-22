import { SearchIndex } from '@domain/models/SearchIndex';
import { IndexingService } from '@application/services/IndexingService';
import { AuditService } from '@infrastructure/audit/AuditService';
import { Pool } from 'pg';
import { getConfig } from '@bootstrap/config';
import { SearchIndexRepository } from '@infrastructure/repositories/SearchIndexRepository';

/**
 * Data Subject Request service for GDPR compliance
 */
export class DsrService {
  private indexingService: IndexingService;
  private auditService: AuditService;
  private searchIndexRepository: SearchIndexRepository;

  constructor() {
    this.indexingService = new IndexingService();
    
    // Initialize audit service with a simple database pool configuration
    const config = getConfig();
    const dbPool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      user: config.postgresUser,
      password: config.postgresPassword,
      database: config.postgresDatabase,
    });
    this.auditService = new AuditService(dbPool);
    
    // Initialize search index repository
    this.searchIndexRepository = new SearchIndexRepository();
  }

  /**
   * Export all user data for DSR request
   * @param userId User ID to export data for
   * @returns User's search index data
   */
  async exportUserData(userId: string): Promise<SearchIndex[]> {
    try {
      console.log(`Exporting search data for user: ${userId}`);
      
      // Find all content owned by the user
      const userData = await this.searchIndexRepository.findByOwnerId(userId);
      
      console.log(`Found ${userData.length} search index records for user: ${userId}`);
      
      // Log the export operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'export'
        );
      } catch (auditError) {
        console.warn('Failed to log DSR export operation to audit log:', auditError);
      }
      
      return userData;
    } catch (error) {
      console.error(`Failed to export search data for user ${userId}:`, error);
      
      // Log the failed export operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'export_failed'
        );
      } catch (auditError) {
        console.warn('Failed to log failed DSR export operation to audit log:', auditError);
      }
      
      throw error;
    }
  }

  /**
   * Delete all user data for DSR request
   * @param userId User ID to delete data for
   * @returns Number of records deleted
   */
  async deleteUserData(userId: string): Promise<number> {
    try {
      console.log(`Deleting search data for user: ${userId}`);
      
      // Find all content owned by the user first for logging purposes
      const userContent = await this.searchIndexRepository.findByOwnerId(userId);
      console.log(`Found ${userContent.length} items to delete for user: ${userId}`);
      
      // Delete all content from Elasticsearch
      const deletedCount = await this.searchIndexRepository.deleteByOwnerId(userId);
      
      // Also delete from Vector DB if we have a way to do that
      // In a real implementation, we would also need to delete embeddings from Vector DB
      // For now, we'll log that this should be done
      console.log(`Deleted ${deletedCount} search data items for user: ${userId}`);
      
      // Log the delete operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'delete'
        );
      } catch (auditError) {
        console.warn('Failed to log DSR delete operation to audit log:', auditError);
      }
      
      return deletedCount;
    } catch (error) {
      console.error(`Failed to delete search data for user ${userId}:`, error);
      
      // Log the failed delete operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'delete_failed'
        );
      } catch (auditError) {
        console.warn('Failed to log failed DSR delete operation to audit log:', auditError);
      }
      
      throw error;
    }
  }

  /**
   * Anonymize user data for DSR request (instead of deletion)
   * @param userId User ID to anonymize data for
   * @returns Number of records anonymized
   */
  async anonymizeUserData(userId: string): Promise<number> {
    try {
      console.log(`Anonymizing search data for user: ${userId}`);
      
      // Find all content owned by the user
      const userContent = await this.searchIndexRepository.findByOwnerId(userId);
      
      let anonymizedCount = 0;
      
      // Anonymize each piece of content
      for (const content of userContent) {
        // Anonymize the content by removing personal information
        // In a real implementation, this would be more sophisticated
        content.text = '[REDACTED]';
        content.metadata = {
          ...content.metadata,
          anonymized: true,
          anonymizedAt: new Date().toISOString()
        };
        
        // Save the anonymized content
        await this.searchIndexRepository.save(content);
        anonymizedCount++;
      }
      
      console.log(`Anonymized ${anonymizedCount} search data items for user: ${userId}`);
      
      // Log the anonymize operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'anonymize'
        );
      } catch (auditError) {
        console.warn('Failed to log DSR anonymize operation to audit log:', auditError);
      }
      
      return anonymizedCount;
    } catch (error) {
      console.error(`Failed to anonymize search data for user ${userId}:`, error);
      
      // Log the failed anonymize operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'anonymize_failed'
        );
      } catch (auditError) {
        console.warn('Failed to log failed DSR anonymize operation to audit log:', auditError);
      }
      
      throw error;
    }
  }

  /**
   * Check if user data exists in the system
   * @param userId User ID to check
   * @returns True if user data exists, false otherwise
   */
  async userDataExists(userId: string): Promise<boolean> {
    try {
      // Check if user data exists by finding content with the user ID
      const userContent = await this.searchIndexRepository.findByOwnerId(userId);
      const exists = userContent.length > 0;
      
      // Log the check operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'check_exists'
        );
      } catch (auditError) {
        console.warn('Failed to log DSR check operation to audit log:', auditError);
      }
      
      return exists;
    } catch (error) {
      console.error(`Failed to check user data existence for user ${userId}:`, error);
      
      // Log the failed check operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'check_exists_failed'
        );
      } catch (auditError) {
        console.warn('Failed to log failed DSR check operation to audit log:', auditError);
      }
      
      throw error;
    }
  }
}