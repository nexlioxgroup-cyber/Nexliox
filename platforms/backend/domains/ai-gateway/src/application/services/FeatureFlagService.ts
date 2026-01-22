export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  rolloutPercentage: number;
  conditions?: FeatureFlagCondition[];
  createdAt: Date;
  updatedAt: Date;
}

export interface FeatureFlagCondition {
  attribute: string;
  operator: "equals" | "notEquals" | "greaterThan" | "lessThan" | "contains";
  value: string | number;
}

export class FeatureFlagEntity implements FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  rolloutPercentage: number;
  conditions?: FeatureFlagCondition[];
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    name: string,
    description: string,
    enabled: boolean,
    rolloutPercentage: number,
    conditions: FeatureFlagCondition[] | undefined,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.enabled = enabled;
    this.rolloutPercentage = rolloutPercentage;
    this.conditions = conditions;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    name: string,
    description: string,
    enabled: boolean = false,
    rolloutPercentage: number = 0,
    conditions?: FeatureFlagCondition[],
  ): FeatureFlagEntity {
    const now = new Date();
    return new FeatureFlagEntity(
      this.generateId(),
      name,
      description,
      enabled,
      rolloutPercentage,
      conditions,
      now,
      now,
    );
  }

  private static generateId(): string {
    return `ff_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  isEnabled(context?: Record<string, any>): boolean {
    // If feature flag is disabled, return false
    if (!this.enabled) {
      return false;
    }

    // If no context provided and rollout is 100%, return true
    if (!context && this.rolloutPercentage >= 100) {
      return true;
    }

    // If no context provided and rollout is 0%, return false
    if (!context && this.rolloutPercentage <= 0) {
      return false;
    }

    // If context is provided, check conditions
    if (context && this.conditions && this.conditions.length > 0) {
      for (const condition of this.conditions) {
        const contextValue = context[condition.attribute];
        if (contextValue === undefined) {
          continue;
        }

        switch (condition.operator) {
          case "equals":
            if (contextValue !== condition.value) return false;
            break;
          case "notEquals":
            if (contextValue === condition.value) return false;
            break;
          case "greaterThan":
            if (
              typeof contextValue === "number" &&
              contextValue <= (condition.value as number)
            )
              return false;
            break;
          case "lessThan":
            if (
              typeof contextValue === "number" &&
              contextValue >= (condition.value as number)
            )
              return false;
            break;
          case "contains":
            if (
              typeof contextValue === "string" &&
              !contextValue.includes(condition.value as string)
            )
              return false;
            break;
        }
      }
    }

    // Check rollout percentage using userId or random
    const userId = context?.userId;
    if (userId) {
      // Use consistent hashing for user-based rollout
      const hash = this.hashString(userId);
      return hash % 100 < this.rolloutPercentage;
    } else {
      // Random rollout
      return Math.random() * 100 < this.rolloutPercentage;
    }
  }

  updateStatus(enabled: boolean): void {
    this.enabled = enabled;
    this.updatedAt = new Date();
  }

  updateRolloutPercentage(percentage: number): void {
    this.rolloutPercentage = Math.max(0, Math.min(100, percentage));
    this.updatedAt = new Date();
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash);
  }
}

export class FeatureFlagService {
  private featureFlags: Map<string, FeatureFlagEntity> = new Map();

  registerFeatureFlag(
    name: string,
    description: string,
    enabled: boolean = false,
    rolloutPercentage: number = 0,
    conditions?: FeatureFlagCondition[],
  ): FeatureFlagEntity {
    const featureFlag = FeatureFlagEntity.create(
      name,
      description,
      enabled,
      rolloutPercentage,
      conditions,
    );
    this.featureFlags.set(featureFlag.id, featureFlag);
    return featureFlag;
  }

  getFeatureFlag(id: string): FeatureFlagEntity | undefined {
    return this.featureFlags.get(id);
  }

  getFeatureFlagByName(name: string): FeatureFlagEntity | undefined {
    for (const featureFlag of this.featureFlags.values()) {
      if (featureFlag.name === name) {
        return featureFlag;
      }
    }
    return undefined;
  }

  getAllFeatureFlags(): FeatureFlagEntity[] {
    return Array.from(this.featureFlags.values());
  }

  isFeatureEnabled(name: string, context?: Record<string, any>): boolean {
    const featureFlag = this.getFeatureFlagByName(name);
    if (!featureFlag) {
      return false;
    }
    return featureFlag.isEnabled(context);
  }

  updateFeatureFlagStatus(name: string, enabled: boolean): void {
    const featureFlag = this.getFeatureFlagByName(name);
    if (featureFlag) {
      featureFlag.updateStatus(enabled);
    }
  }

  updateFeatureFlagRollout(name: string, percentage: number): void {
    const featureFlag = this.getFeatureFlagByName(name);
    if (featureFlag) {
      featureFlag.updateRolloutPercentage(percentage);
    }
  }
}
