export interface Feature {
  name: string;
  value: number | string | boolean;
  weight?: number;
}

export interface FeatureVector {
  userId: string;
  features: Feature[];
  createdAt: Date;
  updatedAt: Date;
}