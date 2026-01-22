import { Payout } from '../../domain/models';

export interface PayoutService {
  // Request a new payout
  requestPayout(userId: string, amount: number, payoutMethod: string, payoutMethodDetails?: Record<string, any>): Promise<Payout>;
  
  // Get payout by ID
  getPayoutById(payoutId: string): Promise<Payout | null>;
  
  // Get payouts for a user
  getUserPayouts(userId: string): Promise<Payout[]>;
  
  // Process a payout (update status to processing)
  processPayout(payoutId: string): Promise<Payout>;
  
  // Complete a payout (update status to completed)
  completePayout(payoutId: string, transactionId?: string): Promise<Payout>;
  
  // Fail a payout (update status to failed)
  failPayout(payoutId: string, failureReason?: string): Promise<Payout>;
  
  // Cancel a payout (update status to cancelled)
  cancelPayout(payoutId: string): Promise<Payout>;
  
  // Validate payout request
  validatePayoutRequest(userId: string, amount: number, payoutMethod: string): Promise<{isValid: boolean, message?: string}>;
}