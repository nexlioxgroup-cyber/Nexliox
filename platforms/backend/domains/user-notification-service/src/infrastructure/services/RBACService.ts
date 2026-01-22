export type UserRole = 'user' | 'admin' | 'moderator' | 'creator' | 'business';
export type Permission = 
  | 'send_notification'
  | 'read_notification'
  | 'delete_notification'
  | 'manage_preferences'
  | 'create_template'
  | 'manage_template'
  | 'process_dsr'
  | 'admin_access';

export interface UserContext {
  userId: string;
  role: UserRole;
  permissions: Permission[];
}

export class RBACService {
  private rolePermissions: Map<UserRole, Permission[]> = new Map();

  constructor() {
    this.initializeRolePermissions();
  }

  private initializeRolePermissions(): void {
    // Define permissions for each role
    this.rolePermissions.set('user', [
      'send_notification',
      'read_notification',
      'delete_notification',
      'manage_preferences',
      'process_dsr'
    ]);

    this.rolePermissions.set('creator', [
      'send_notification',
      'read_notification',
      'delete_notification',
      'manage_preferences',
      'create_template',
      'process_dsr'
    ]);

    this.rolePermissions.set('business', [
      'send_notification',
      'read_notification',
      'delete_notification',
      'manage_preferences',
      'create_template',
      'manage_template',
      'process_dsr'
    ]);

    this.rolePermissions.set('moderator', [
      'send_notification',
      'read_notification',
      'delete_notification',
      'manage_preferences',
      'create_template',
      'manage_template',
      'process_dsr'
    ]);

    this.rolePermissions.set('admin', [
      'send_notification',
      'read_notification',
      'delete_notification',
      'manage_preferences',
      'create_template',
      'manage_template',
      'process_dsr',
      'admin_access'
    ]);
  }

  /**
   * Check if a user has a specific permission
   * @param userContext The user context containing role and permissions
   * @param permission The permission to check
   * @returns True if the user has the permission, false otherwise
   */
  hasPermission(userContext: UserContext, permission: Permission): boolean {
    // First check if the user has the permission directly
    if (userContext.permissions.includes(permission)) {
      return true;
    }

    // Then check if the user's role includes the permission
    const rolePermissions = this.rolePermissions.get(userContext.role);
    if (rolePermissions && rolePermissions.includes(permission)) {
      return true;
    }

    return false;
  }

  /**
   * Check if a user has all required permissions
   * @param userContext The user context containing role and permissions
   * @param permissions The permissions to check
   * @returns True if the user has all permissions, false otherwise
   */
  hasAllPermissions(userContext: UserContext, permissions: Permission[]): boolean {
    return permissions.every(permission => this.hasPermission(userContext, permission));
  }

  /**
   * Check if a user has any of the required permissions
   * @param userContext The user context containing role and permissions
   * @param permissions The permissions to check
   * @returns True if the user has any of the permissions, false otherwise
   */
  hasAnyPermission(userContext: UserContext, permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(userContext, permission));
  }

  /**
   * Create a user context from JWT payload
   * @param jwtPayload The JWT payload
   * @returns A UserContext object
   */
  createUserContext(jwtPayload: any): UserContext {
    const userId = jwtPayload.userId;
    const userType = jwtPayload.userType || 'user';
    
    // Map userType to role
    let role: UserRole = 'user';
    switch (userType) {
      case 'creator':
        role = 'creator';
        break;
      case 'business':
        role = 'business';
        break;
      default:
        role = 'user';
    }
    
    // Get permissions based on role
    const permissions = this.rolePermissions.get(role) || [];
    
    return {
      userId,
      role,
      permissions
    };
  }

  /**
   * Authorize a user for a specific action
   * @param userContext The user context
   * @param permission The required permission
   * @param resourceUserId Optional user ID of the resource owner
   * @returns True if authorized, false otherwise
   */
  authorize(userContext: UserContext, permission: Permission, resourceUserId?: string): boolean {
    // Check if user has the required permission
    if (!this.hasPermission(userContext, permission)) {
      return false;
    }

    // For admin users, allow access to all resources
    if (userContext.role === 'admin') {
      return true;
    }

    // For actions on user's own resources, allow access
    if (resourceUserId && userContext.userId === resourceUserId) {
      return true;
    }

    // For moderator role, allow access to other users' resources for certain permissions
    if (userContext.role === 'moderator' && 
        ['read_notification', 'delete_notification'].includes(permission)) {
      return true;
    }

    // For other cases, deny access
    return false;
  }

  /**
   * Get all permissions for a role
   * @param role The role
   * @returns Array of permissions
   */
  getRolePermissions(role: UserRole): Permission[] {
    return this.rolePermissions.get(role) || [];
  }

  /**
   * Add a custom permission to a user
   * @param userContext The user context
   * @param permission The permission to add
   */
  addPermission(userContext: UserContext, permission: Permission): void {
    if (!userContext.permissions.includes(permission)) {
      userContext.permissions.push(permission);
    }
  }

  /**
   * Remove a permission from a user
   * @param userContext The user context
   * @param permission The permission to remove
   */
  removePermission(userContext: UserContext, permission: Permission): void {
    const index = userContext.permissions.indexOf(permission);
    if (index > -1) {
      userContext.permissions.splice(index, 1);
    }
  }
}