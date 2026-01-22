import { Creative, CreativeType, CreativeStatus } from '../../domain/models/Creative';

export interface CreativeService {
  createCreative(
    campaignId: string,
    name: string,
    type: CreativeType,
    url: string,
    width: number,
    height: number,
    fileSize: number,
    mimeType: string,
    metadata: any
  ): Promise<Creative>;
  
  getCreativeById(id: string): Promise<Creative | null>;
  getCreativesByCampaignId(campaignId: string): Promise<Creative[]>;
  updateCreative(id: string, updates: Partial<Creative>): Promise<Creative>;
  deleteCreative(id: string): Promise<void>;
  approveCreative(id: string): Promise<Creative>;
  rejectCreative(id: string): Promise<Creative>;
}