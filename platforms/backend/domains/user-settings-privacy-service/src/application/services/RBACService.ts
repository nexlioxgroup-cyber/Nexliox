import { RedisClient } from '../../infrastructure/redis-client';

/**
 * RBAC (Role-Based Access Control) Service
 * Implements fine-grained access control for user settings and DSR operations
 * Supports resource-level permissions, context-aware checks, and audit logging
 */

export interface Permission {
  resource: string;
  action: string;
  conditions?: Record<string, any>;
  requiresMFA?: boolean; // Whether MFA is required for this permission
}

export interface Role {
  name: string;
  permissions: Permission[];
  description?: string;
}

export const PREDEFINED_ROLES: Record<string, Role> = {
  user: {
    name: 'user',
    description: 'Standard user with self-service settings access',
    permissions: [
      { resource: 'settings', action: 'read', conditions: { owner: true } },
      { resource: 'settings', action: 'update', conditions: { owner: true } },
      { resource: 'dsr', action: 'create', conditions: { owner: true }, requiresMFA: true },
      { resource: 'dsr', action: 'read', conditions: { owner: true } },
    ]
  },
  dsr_processor: {
    name: 'dsr_processor',
    description: 'Background worker processing DSR requests',
    permissions: [
      { resource: 'dsr', action: 'process' },
      { resource: 'dsr', action: 'read' },
      { resource: 'dsr', action: 'update' },
      { resource: 'user_settings', action: 'read' },
      { resource: 'user_settings', action: 'export' },
      { resource: 'user_settings', action: 'delete', requiresMFA: true },
    ]
  },
  compliance_officer: {
    name: 'compliance_officer',
    description: 'Compliance team member for DSR verification and audits',
    permissions: [
      { resource: 'dsr', action: 'read' },
      { resource: 'dsr', action: 'approve', requiresMFA: true },
      { resource: 'dsr', action: 'reject', requiresMFA: true },
      { resource: 'audit', action: 'read' },
      { resource: 'consent', action: 'read' },
    ]
  },
  dsr_admin: {
    name: 'dsr_admin',
    description: 'DSR administration with full control over DSR lifecycle',
    permissions: [
      { resource: 'dsr', action: 'create', requiresMFA: true },
      { resource: 'dsr', action: 'read' },
      { resource: 'dsr', action: 'update', requiresMFA: true },
      { resource: 'dsr', action: 'process' },
      { resource: 'dsr', action: 'approve', requiresMFA: true },
      { resource: 'dsr', action: 'reject', requiresMFA: true },
      { resource: 'dsr', action: 'delete', requiresMFA: true },
      { resource: 'legal_hold', action: 'manage', requiresMFA: true },
    ]
  },
  admin: {
    name: 'admin',
    description: 'System administrator with full access',
    permissions: [
      { resource: '*', action: '*', requiresMFA: true }
    ]
  }
};

export class RBACService {
  constructor(
    private readonly redisClient: RedisClient,
    private readonly auditLogger?: (userId: string, action: string, resource: string, allowed: boolean) => Promise<void>
  ) {}

  /**
   * Get user roles from Redis
   * @param userId User ID
   * @returns Array of role names
   */
  async getUserRoles(userId: string): Promise<string[]> {
    try {
      const key = `roles:${userId}`;
      const raw = await this.redisClient.get(key);
      if (!raw) return ['user']; // Default role
      return JSON.parse(raw) as string[];
    } catch (error) {
      console.warn('Failed to load roles for user', userId, error);
      return ['user']; // Default role on error
    }
  }

  /**
   * Check if user can perform an action on a resource
   * @param userId User ID
   * @param action Action to perform (e.g., 'read', 'delete', 'process')
   * @param resource Resource type (e.g., 'dsr', 'settings')
   * @param context Additional context for condition evaluation
   * @param mfaVerified Whether MFA has been verified (required for certain permissions)
   * @returns True if action is allowed
   */
  async can(
    userId: string,
    action: string,
    resource: string,
    context?: Record<string, any>,
    mfaVerified: boolean = false
  ): Promise<boolean> {
    const roles = await this.getUserRoles(userId);
    
    for (const roleName of roles) {
      const role = PREDEFINED_ROLES[roleName];
      if (!role) continue;

      for (const permission of role.permissions) {
        // Check resource match (support wildcards)
        const resourceMatch = permission.resource === '*' || 
                             permission.resource === resource;
        
        // Check action match (support wildcards)
        const actionMatch = permission.action === '*' || 
                           permission.action === action;

        if (resourceMatch && actionMatch) {
          // Check MFA requirement
          if (permission.requiresMFA && !mfaVerified) {
            console.warn(`MFA verification required for ${action} on ${resource}`);
            await this.auditAccess(userId, action, resource, false);
            return false;
          }

          // Evaluate conditions if present
          if (permission.conditions) {
            if (this.evaluateConditions(permission.conditions, context || {})) {
              await this.auditAccess(userId, action, resource, true);
              return true;
            }
          } else {
            // No conditions, permission granted
            await this.auditAccess(userId, action, resource, true);
            return true;
          }
        }
      }
    }

    // Access denied
    await this.auditAccess(userId, action, resource, false);
    return false;
  }

  /**
   * Require DSR processing access with additional security checks
   * @param userId User ID performing the operation
   * @param targetUserId User whose data is being accessed
   * @param operation DSR operation type
   * @param mfaVerified Whether MFA has been verified (required for destructive operations)
   * @returns True if access is allowed
   */
  async canProcessDSR(
    userId: string,
    targetUserId: string,
    operation: 'export' | 'delete' | 'correct',
    mfaVerified: boolean = false
  ): Promise<boolean> {
    // Check role-based access
    const allowed = await this.can(userId, 'process', 'dsr', { targetUserId });
    if (!allowed) return false;

    // Additional security checks for destructive operations
    if (operation === 'delete' || operation === 'correct') {
      // MFA is required for destructive operations
      if (!mfaVerified) {
        console.warn(`MFA verification required for ${operation} operation on user ${targetUserId}`);
        return false;
      }

      // Verify legal hold is not in place
      try {
        const legalHoldKey = `legal_hold:${targetUserId}`;
        const legalHold = await this.redisClient.get(legalHoldKey);
        if (legalHold) {
          console.warn(`Legal hold in place for user ${targetUserId}, blocking DSR ${operation}`);
          return false;
        }
      } catch (error) {
        console.warn('Failed to check legal hold status:', error);
        return false;
      }
    }

    return true;
  }

  /**
   * Evaluate permission conditions against context
   * @param conditions Permission conditions to check
   * @param context Runtime context
   * @returns True if all conditions are satisfied
   */
  private evaluateConditions(
    conditions: Record<string, any>,
    context: Record<string, any>
  ): boolean {
    for (const [key, value] of Object.entries(conditions)) {
      if (key === 'owner') {
        // Special condition: user must be resource owner
        if (value === true && context.owner !== true) {
          return false;
        }
      } else if (key in context) {
        // General condition: must match context value
        if (context[key] !== value) {
          return false;
        }
      } else {
        // Condition key not in context, fail
        return false;
      }
    }
    return true;
  }

  /**
   * Audit access attempt
   * @param userId User ID
   * @param action Action attempted
   * @param resource Resource type
   * @param allowed Whether access was allowed
   */
  private async auditAccess(
    userId: string,
    action: string,
    resource: string,
    allowed: boolean
  ): Promise<void> {
    if (this.auditLogger) {
      try {
        await this.auditLogger(userId, action, resource, allowed);
      } catch (error) {
        console.warn('Failed to audit access:', error);
      }
    }
  }

  /**
   * Assign a role to a user
   * @param userId User ID
   * @param role Role name
   * @returns True if assignment successful
   */
  async assignRole(userId: string, role: string): Promise<boolean> {
    if (!PREDEFINED_ROLES[role]) {
      throw new Error(`Unknown role: ${role}`);
    }

    try {
      const rolesKey = `roles:${userId}`;
      const current = await this.getUserRoles(userId);
      
      if (!current.includes(role)) {
        current.push(role);
        await this.redisClient.set(rolesKey, JSON.stringify(current));
      }
      return true;
    } catch (error) {
      console.error('Failed to assign role:', error);
      return false;
    }
  }

  /**
   * Revoke a role from a user
   * @param userId User ID
   * @param role Role name
   * @returns True if revocation successful
   */
  async revokeRole(userId: string, role: string): Promise<boolean> {
    try {
      const rolesKey = `roles:${userId}`;
      const current = await this.getUserRoles(userId);
      
      const updated = current.filter(r => r !== role);
      await this.redisClient.set(rolesKey, JSON.stringify(updated));
      return true;
    } catch (error) {
      console.error('Failed to revoke role:', error);
      return false;
    }
  }
}

export const createRBACService = (
  redisClient: RedisClient,
  auditLogger?: (userId: string, action: string, resource: string, allowed: boolean) => Promise<void>
) => new RBACService(redisClient, auditLogger);
