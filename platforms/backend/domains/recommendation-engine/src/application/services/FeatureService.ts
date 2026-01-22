import { FeatureVector } from '@domain/models/Feature';
import { FeatureRepository } from '@domain/repositories/FeatureRepository';

export class FeatureService {
  constructor(private featureRepository: FeatureRepository) {}

  async getFeatureVector(userId: string): Promise<FeatureVector | null> {
    return await this.featureRepository.getFeatureVector(userId);
  }
  
  async saveFeatureVector(featureVector: FeatureVector): Promise<FeatureVector> {
    return await this.featureRepository.saveFeatureVector(featureVector);
  }
  
  async updateFeatureVector(userId: string, features: FeatureVector['features']): Promise<FeatureVector> {
    return await this.featureRepository.updateFeatureVector(userId, features);
  }
  
  async deleteFeatureVector(userId: string): Promise<void> {
    return await this.featureRepository.deleteFeatureVector(userId);
  }
}