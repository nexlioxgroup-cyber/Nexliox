import { FeatureVector } from '../models/Feature';

export interface FeatureRepository {
  saveFeatureVector(featureVector: FeatureVector): Promise<FeatureVector>;
  getFeatureVector(userId: string): Promise<FeatureVector | null>;
  updateFeatureVector(userId: string, features: FeatureVector['features']): Promise<FeatureVector>;
  deleteFeatureVector(userId: string): Promise<void>;
}