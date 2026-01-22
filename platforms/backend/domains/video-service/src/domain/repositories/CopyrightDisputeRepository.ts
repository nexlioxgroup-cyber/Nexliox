import { CopyrightDispute } from '../models/CopyrightDispute';

export interface CopyrightDisputeRepository {
  create(dispute: Omit<CopyrightDispute, 'id' | 'createdAt' | 'updatedAt'>): Promise<CopyrightDispute>;
  findById(id: string): Promise<CopyrightDispute | null>;
  findByMatchId(matchId: string): Promise<CopyrightDispute[]>;
  findByVideoId(videoId: string): Promise<CopyrightDispute[]>;
  findByStatus(status: CopyrightDispute['status']): Promise<CopyrightDispute[]>;
  findPendingDisputes(): Promise<CopyrightDispute[]>;
  update(id: string, dispute: Partial<CopyrightDispute>): Promise<CopyrightDispute>;
  delete(id: string): Promise<void>;
  findAll(): Promise<CopyrightDispute[]>;
  
  // Data retention methods
  deleteDisputesOlderThan(cutoffDate: Date): Promise<number>;
}