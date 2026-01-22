import { EscrowService } from '@application/services/EscrowService';

export class EscrowAutoReleaseJob {
  private escrowService: EscrowService;

  constructor(escrowService: EscrowService) {
    this.escrowService = escrowService;
  }

  async execute(): Promise<void> {
    try {
      console.log('Starting escrow auto-release job');
      
      const releasedCount = await this.escrowService.autoReleaseEscrows();
      
      console.log(`Escrow auto-release job completed. Released ${releasedCount} escrows`);
    } catch (error) {
      console.error('Error in EscrowAutoReleaseJob:', error);
      throw error;
    }
  }
}