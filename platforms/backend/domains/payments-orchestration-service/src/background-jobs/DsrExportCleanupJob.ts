import { DsrExportRequestRepository } from '../domain/repositories/DsrExportRequestRepository';

export class DsrExportCleanupJob {
  constructor(private exportRepository: DsrExportRequestRepository) {}

  async execute(): Promise<void> {
    try {
      const deletedCount = await this.exportRepository.deleteExpired();
      console.log(`Cleaned up ${deletedCount} expired DSR export requests`);
    } catch (error) {
      console.error('Error in DsrExportCleanupJob:', error);
      throw error;
    }
  }
}