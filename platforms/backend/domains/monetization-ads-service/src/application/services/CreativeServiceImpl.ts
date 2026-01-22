import { Creative, CreativeType, CreativeStatus } from '../../domain/models/Creative';
import { CreativeRepository } from '../../domain/repositories/CreativeRepository';
import { CreativeService } from './CreativeService';

export class CreativeServiceImpl implements CreativeService {
  constructor(private creativeRepository: CreativeRepository) {}

  async createCreative(
    campaignId: string,
    name: string,
    type: CreativeType,
    url: string,
    width: number,
    height: number,
    fileSize: number,
    mimeType: string,
    metadata: any
  ): Promise<Creative> {
    const creativeData = {
      campaignId,
      name,
      type,
      status: CreativeStatus.DRAFT,
      url,
      width,
      height,
      fileSize,
      mimeType,
      metadata
    };

    return this.creativeRepository.create(creativeData);
  }

  async getCreativeById(id: string): Promise<Creative | null> {
    return this.creativeRepository.findById(id);
  }

  async getCreativesByCampaignId(campaignId: string): Promise<Creative[]> {
    return this.creativeRepository.findByCampaignId(campaignId);
  }

  async updateCreative(id: string, updates: Partial<Creative>): Promise<Creative> {
    return this.creativeRepository.update(id, updates);
  }

  async deleteCreative(id: string): Promise<void> {
    return this.creativeRepository.delete(id);
  }

  async approveCreative(id: string): Promise<Creative> {
    return this.creativeRepository.update(id, { status: CreativeStatus.ACTIVE });
  }

  async rejectCreative(id: string): Promise<Creative> {
    return this.creativeRepository.update(id, { status: CreativeStatus.REJECTED });
  }
}