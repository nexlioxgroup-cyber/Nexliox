// Define permissions for story-status-service
export enum StoryStatusPermission {
  // Story permissions
  READ_STORIES = 'read_stories',
  CREATE_STORIES = 'create_stories',
  MANAGE_OWN_STORIES = 'manage_own_stories',
  MANAGE_ALL_STORIES = 'manage_all_stories',
  INTERACT_WITH_STORIES = 'interact_with_stories',
  
  // Draft permissions
  CREATE_DRAFTS = 'create_drafts',
  MANAGE_OWN_DRAFTS = 'manage_own_drafts',
  MANAGE_ALL_DRAFTS = 'manage_all_drafts',
  
  // Template permissions
  CREATE_TEMPLATES = 'create_templates',
  MANAGE_OWN_TEMPLATES = 'manage_own_templates',
  MANAGE_ALL_TEMPLATES = 'manage_all_templates',
  USE_PUBLIC_TEMPLATES = 'use_public_templates',
  USE_PRIVATE_TEMPLATES = 'use_private_templates',
  
  // Asset permissions
  UPLOAD_ASSETS = 'upload_assets',
  MANAGE_OWN_ASSETS = 'manage_own_assets',
  MANAGE_ALL_ASSETS = 'manage_all_assets',
  
  // Blocking permissions
  BLOCK_STORIES = 'block_stories',
  UNBLOCK_STORIES = 'unblock_stories',
  
  // Admin permissions
  VIEW_ANALYTICS = 'view_analytics',
  MANAGE_SYSTEM = 'manage_system'
}

export type StoryStatusPermissionType = StoryStatusPermission;

export enum Role {
  USER = 'user',
  CREATOR = 'creator',
  ADMIN = 'admin'
}

export class RBACService {
  private rolePermissions: Map<Role, Set<StoryStatusPermission>> = new Map();

  constructor() {
    this.initializeRolePermissions();
  }

  private initializeRolePermissions(): void {
    // User role permissions
    this.rolePermissions.set(Role.USER, new Set([
      StoryStatusPermission.READ_STORIES,
      StoryStatusPermission.CREATE_STORIES,
      StoryStatusPermission.MANAGE_OWN_STORIES,
      StoryStatusPermission.INTERACT_WITH_STORIES,
      StoryStatusPermission.CREATE_DRAFTS,
      StoryStatusPermission.MANAGE_OWN_DRAFTS,
      StoryStatusPermission.USE_PUBLIC_TEMPLATES,
      StoryStatusPermission.UPLOAD_ASSETS,
      StoryStatusPermission.MANAGE_OWN_ASSETS,
      StoryStatusPermission.BLOCK_STORIES,
      StoryStatusPermission.UNBLOCK_STORIES
    ]));

    // Creator role permissions
    this.rolePermissions.set(Role.CREATOR, new Set([
      ...Array.from(this.rolePermissions.get(Role.USER)!),
      StoryStatusPermission.CREATE_TEMPLATES,
      StoryStatusPermission.MANAGE_OWN_TEMPLATES,
      StoryStatusPermission.USE_PRIVATE_TEMPLATES,
      StoryStatusPermission.VIEW_ANALYTICS
    ]));

    // Admin role permissions
    this.rolePermissions.set(Role.ADMIN, new Set([
      ...Array.from(this.rolePermissions.get(Role.CREATOR)!),
      StoryStatusPermission.MANAGE_ALL_STORIES,
      StoryStatusPermission.MANAGE_ALL_DRAFTS,
      StoryStatusPermission.MANAGE_ALL_TEMPLATES,
      StoryStatusPermission.MANAGE_ALL_ASSETS,
      StoryStatusPermission.MANAGE_SYSTEM
    ]));
  }

  async hasPermission(role: Role, permission: StoryStatusPermission): Promise<boolean> {
    const permissions = this.rolePermissions.get(role);
    if (!permissions) {
      return false;
    }
    return permissions.has(permission);
  }

  async hasAnyPermission(role: Role, permissions: StoryStatusPermission[]): Promise<boolean> {
    const rolePermissions = this.rolePermissions.get(role);
    if (!rolePermissions) {
      return false;
    }
    
    return permissions.some(permission => rolePermissions.has(permission));
  }

  async hasAllPermissions(role: Role, permissions: StoryStatusPermission[]): Promise<boolean> {
    const rolePermissions = this.rolePermissions.get(role);
    if (!rolePermissions) {
      return false;
    }
    
    return permissions.every(permission => rolePermissions.has(permission));
  }
}