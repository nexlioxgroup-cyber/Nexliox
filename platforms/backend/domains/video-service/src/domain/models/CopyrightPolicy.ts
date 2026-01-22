export interface CopyrightPolicy {
  id: string;
  referenceId: string;
  action: 'block' | 'monetize' | 'track';
  region?: string; // Optional region for region-specific policies
  createdAt: Date;
  updatedAt: Date;
}