export interface ExperimentVariant {
  id: string;
  name: string;
  weight: number; // Weight for traffic allocation (0-1)
  config: Record<string, any>; // Configuration for this variant
}

export interface Experiment {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  variants: ExperimentVariant[];
  startDate: Date;
  endDate?: Date;
}

export interface UserAssignment {
  userId: string;
  experimentId: string;
  variantId: string;
  assignedAt: Date;
}

export interface ExperimentResult {
  experimentId: string;
  variantId: string;
  metricName: string;
  value: number;
  timestamp: Date;
}