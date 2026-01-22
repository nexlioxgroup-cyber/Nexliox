import { CreatorTier } from '../../domain/models';

export interface CreatorService {
  getCreatorTier(userId: string): Promise<CreatorTier>;
}