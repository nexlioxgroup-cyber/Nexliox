import { CopyrightMatch } from '../models/CopyrightMatch';

export interface CopyrightMatchRepository {
  create(match: CopyrightMatch): Promise<CopyrightMatch>;
  findById(id: string): Promise<CopyrightMatch | null>;
  findByVideoId(videoId: string): Promise<CopyrightMatch[]>;
  update(id: string, match: Partial<CopyrightMatch>): Promise<CopyrightMatch>;
  delete(id: string): Promise<void>;
  
  // Data retention methods
  deleteMatchesOlderThan(cutoffDate: Date): Promise<number>;
}