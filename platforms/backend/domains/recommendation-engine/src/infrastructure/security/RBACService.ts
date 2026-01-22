// Role-Based Access Control Service for Recommendation Engine

export enum Role {
  USER = 'user',
  CREATOR = 'creator',
  ADMIN = 'admin',
  MODEL_TUNER = 'model_tuner'
}

export enum Permission {
  // Basic recommendation permissions
  READ_RECOMMENDATIONS = 'read:recommendations',
  GENERATE_RECOMMENDATIONS = 'generate:recommendations',
  RECORD_FEEDBACK = 'record:feedback',
  
  // Admin permissions
  MANAGE_MODELS = 'manage:models',
  VIEW_ANALYTICS = 'view:analytics',
  MANAGE_SYSTEM = 'manage:system',
  
  // Model tuner permissions
  TUNE_MODELS = 'tune:models',
  VIEW_MODEL_PERFORMANCE = 'view:model_performance'
}

export interface RBACPolicy {
  role: Role;
  permissions: Permission[];
}

export class RBACService {
  private policies: RBACPolicy[];

  constructor() {
    this.policies = [
      {
        role: Role.USER,
        permissions: [
          Permission.READ_RECOMMENDATIONS,
          Permission.GENERATE_RECOMMENDATIONS,
          Permission.RECORD_FEEDBACK
        ]
      },
      {
        role: Role.CREATOR,
        permissions: [
          Permission.READ_RECOMMENDATIONS,
          Permission.GENERATE_RECOMMENDATIONS,
          Permission.RECORD_FEEDBACK
        ]
      },
      {
        role: Role.MODEL_TUNER,
        permissions: [
          Permission.READ_RECOMMENDATIONS,
          Permission.GENERATE_RECOMMENDATIONS,
          Permission.RECORD_FEEDBACK,
          Permission.TUNE_MODELS,
          Permission.VIEW_MODEL_PERFORMANCE
        ]
      },
      {
        role: Role.ADMIN,
        permissions: [
          Permission.READ_RECOMMENDATIONS,
          Permission.GENERATE_RECOMMENDATIONS,
          Permission.RECORD_FEEDBACK,
          Permission.MANAGE_MODELS,
          Permission.VIEW_ANALYTICS,
          Permission.MANAGE_SYSTEM,
          Permission.TUNE_MODELS,
          Permission.VIEW_MODEL_PERFORMANCE
        ]
      }
    ];
  }

  async hasPermission(role: Role, permission: Permission): Promise<boolean> {
    const policy = this.policies.find(p => p.role === role);
    if (!policy) {
      return false;
    }
    return policy.permissions.includes(permission);
  }

  async hasAnyPermission(role: Role, permissions: Permission[]): Promise<boolean> {
    for (const permission of permissions) {
      if (await this.hasPermission(role, permission)) {
        return true;
      }
    }
    return false;
  }

  async hasAllPermissions(role: Role, permissions: Permission[]): Promise<boolean> {
    for (const permission of permissions) {
      if (!await this.hasPermission(role, permission)) {
        return false;
      }
    }
    return true;
  }
}