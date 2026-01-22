// Role-Based Access Control Service with per-tenant support

export enum Role {
  USER = 'user',
  CREATOR = 'creator',
  ADMIN = 'admin',
  TENANT_ADMIN = 'tenant_admin'
}

export interface Permission {
  resource: string;
  action: string;
  tenantId?: string; // Optional tenant ID for per-tenant permissions
}

export interface UserContext {
  userId: string;
  role: Role;
  tenantId?: string;
}

export class RBACService {
  private rolePermissions: Map<Role, Permission[]> = new Map();
  
  constructor() {
    // Define permissions for each role
    this.rolePermissions.set(Role.USER, [
      { resource: 'search', action: 'read' },
      { resource: 'autocomplete', action: 'read' },
      { resource: 'trending', action: 'read' }
    ]);
    
    this.rolePermissions.set(Role.CREATOR, [
      { resource: 'search', action: 'read' },
      { resource: 'autocomplete', action: 'read' },
      { resource: 'trending', action: 'read' },
      { resource: 'own_content', action: 'index' },
      { resource: 'own_content', action: 'delete' }
    ]);
    
    this.rolePermissions.set(Role.ADMIN, [
      { resource: '*', action: '*' }
    ]);
    
    this.rolePermissions.set(Role.TENANT_ADMIN, [
      { resource: 'search', action: 'read' },
      { resource: 'autocomplete', action: 'read' },
      { resource: 'trending', action: 'read' },
      { resource: 'content', action: 'index' },
      { resource: 'content', action: 'delete' },
      { resource: 'content', action: 'bulk_index' },
      { resource: 'admin', action: 'read' },
      { resource: 'admin', action: 'update' }
    ]);
  }
  
  async hasPermission(userContext: UserContext, resource: string, action: string): Promise<boolean> {
    const permissions = this.rolePermissions.get(userContext.role);
    if (!permissions) {
      return false;
    }
    
    // Check for exact match
    const hasExactPermission = permissions.some(
      perm => perm.resource === resource && perm.action === action
    );
    
    if (hasExactPermission) {
      // If the user has a tenant ID, check if the permission is tenant-specific
      if (userContext.tenantId) {
        // Check for tenant-specific permissions
        const hasTenantPermission = permissions.some(
          perm => perm.resource === resource && 
                  perm.action === action && 
                  perm.tenantId === userContext.tenantId
        );
        
        // If there are tenant-specific permissions, the user must have one
        const hasTenantSpecificPermissions = permissions.some(
          perm => perm.resource === resource && 
                  perm.action === action && 
                  perm.tenantId !== undefined
        );
        
        if (hasTenantSpecificPermissions && !hasTenantPermission) {
          return false;
        }
      }
      
      return true;
    }
    
    // Check for wildcard permissions
    const hasWildcardResource = permissions.some(
      perm => perm.resource === '*' && perm.action === action
    );
    
    const hasWildcardAction = permissions.some(
      perm => perm.resource === resource && perm.action === '*'
    );
    
    const hasFullAccess = permissions.some(
      perm => perm.resource === '*' && perm.action === '*'
    );
    
    return hasWildcardResource || hasWildcardAction || hasFullAccess;
  }
  
  /**
   * Add a custom permission for a specific role
   * @param role The role to add the permission to
   * @param permission The permission to add
   */
  addPermission(role: Role, permission: Permission): void {
    const permissions = this.rolePermissions.get(role) || [];
    permissions.push(permission);
    this.rolePermissions.set(role, permissions);
  }
  
  /**
   * Remove a permission from a specific role
   * @param role The role to remove the permission from
   * @param permission The permission to remove
   */
  removePermission(role: Role, permission: Permission): void {
    const permissions = this.rolePermissions.get(role) || [];
    const filteredPermissions = permissions.filter(
      perm => !(perm.resource === permission.resource && 
                perm.action === permission.action &&
                perm.tenantId === permission.tenantId)
    );
    this.rolePermissions.set(role, filteredPermissions);
  }
  
  /**
   * Get all permissions for a specific role
   * @param role The role to get permissions for
   * @returns Array of permissions
   */
  getPermissions(role: Role): Permission[] {
    return this.rolePermissions.get(role) || [];
  }
}