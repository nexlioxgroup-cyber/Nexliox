import { RBACService, UserContext, Permission } from '../../src/infrastructure/services/RBACService';

describe('RBACService', () => {
  let rbacService: RBACService;

  beforeEach(() => {
    rbacService = new RBACService();
  });

  describe('createUserContext', () => {
    it('should create user context with correct role mapping', () => {
      const jwtPayload = {
        userId: 'user-123',
        userType: 'creator'
      };

      const userContext = rbacService.createUserContext(jwtPayload);
      
      expect(userContext.userId).toBe('user-123');
      expect(userContext.role).toBe('creator');
      expect(userContext.permissions).toContain('create_template');
    });

    it('should default to user role for unknown user types', () => {
      const jwtPayload = {
        userId: 'user-123',
        userType: 'unknown'
      };

      const userContext = rbacService.createUserContext(jwtPayload);
      
      expect(userContext.userId).toBe('user-123');
      expect(userContext.role).toBe('user');
    });
  });

  describe('hasPermission', () => {
    let userContext: UserContext;

    beforeEach(() => {
      userContext = {
        userId: 'user-123',
        role: 'creator',
        permissions: ['send_notification']
      };
    });

    it('should return true for direct permissions', () => {
      expect(rbacService.hasPermission(userContext, 'send_notification')).toBe(true);
    });

    it('should return true for role-based permissions', () => {
      expect(rbacService.hasPermission(userContext, 'create_template')).toBe(true);
    });

    it('should return false for missing permissions', () => {
      expect(rbacService.hasPermission(userContext, 'admin_access')).toBe(false);
    });
  });

  describe('hasAllPermissions', () => {
    let userContext: UserContext;

    beforeEach(() => {
      userContext = {
        userId: 'user-123',
        role: 'business',
        permissions: ['send_notification']
      };
    });

    it('should return true when user has all required permissions', () => {
      const permissions: Permission[] = ['send_notification', 'create_template', 'manage_template'];
      expect(rbacService.hasAllPermissions(userContext, permissions)).toBe(true);
    });

    it('should return false when user is missing any required permission', () => {
      const permissions: Permission[] = ['send_notification', 'admin_access'];
      expect(rbacService.hasAllPermissions(userContext, permissions)).toBe(false);
    });
  });

  describe('hasAnyPermission', () => {
    let userContext: UserContext;

    beforeEach(() => {
      userContext = {
        userId: 'user-123',
        role: 'user',
        permissions: ['send_notification']
      };
    });

    it('should return true when user has any of the required permissions', () => {
      const permissions: Permission[] = ['send_notification', 'admin_access'];
      expect(rbacService.hasAnyPermission(userContext, permissions)).toBe(true);
    });

    it('should return false when user has none of the required permissions', () => {
      const permissions: Permission[] = ['admin_access', 'manage_template'];
      expect(rbacService.hasAnyPermission(userContext, permissions)).toBe(false);
    });
  });

  describe('authorize', () => {
    it('should authorize admin users for all actions', () => {
      const userContext: UserContext = {
        userId: 'admin-123',
        role: 'admin',
        permissions: []
      };

      expect(rbacService.authorize(userContext, 'admin_access')).toBe(true);
      expect(rbacService.authorize(userContext, 'delete_notification', 'user-456')).toBe(true);
    });

    it('should authorize users for their own resources', () => {
      const userContext: UserContext = {
        userId: 'user-123',
        role: 'user',
        permissions: ['read_notification']
      };

      expect(rbacService.authorize(userContext, 'read_notification', 'user-123')).toBe(true);
    });

    it('should authorize moderators for certain actions on other users resources', () => {
      const userContext: UserContext = {
        userId: 'mod-123',
        role: 'moderator',
        permissions: ['read_notification']
      };

      expect(rbacService.authorize(userContext, 'read_notification', 'user-456')).toBe(true);
      expect(rbacService.authorize(userContext, 'delete_notification', 'user-456')).toBe(true);
    });

    it('should deny unauthorized access', () => {
      const userContext: UserContext = {
        userId: 'user-123',
        role: 'user',
        permissions: ['read_notification']
      };

      expect(rbacService.authorize(userContext, 'admin_access')).toBe(false);
      expect(rbacService.authorize(userContext, 'delete_notification', 'user-456')).toBe(false);
    });
  });

  describe('getRolePermissions', () => {
    it('should return permissions for a role', () => {
      const permissions = rbacService.getRolePermissions('admin');
      expect(permissions).toContain('admin_access');
      expect(permissions).toContain('send_notification');
    });

    it('should return empty array for unknown roles', () => {
      const permissions = rbacService.getRolePermissions('unknown' as any);
      expect(permissions).toHaveLength(0);
    });
  });

  describe('addPermission', () => {
    it('should add a permission to user context', () => {
      const userContext: UserContext = {
        userId: 'user-123',
        role: 'user',
        permissions: ['send_notification']
      };

      rbacService.addPermission(userContext, 'create_template');
      expect(userContext.permissions).toContain('create_template');
    });

    it('should not duplicate existing permissions', () => {
      const userContext: UserContext = {
        userId: 'user-123',
        role: 'user',
        permissions: ['send_notification']
      };

      rbacService.addPermission(userContext, 'send_notification');
      expect(userContext.permissions.filter(p => p === 'send_notification')).toHaveLength(1);
    });
  });

  describe('removePermission', () => {
    it('should remove a permission from user context', () => {
      const userContext: UserContext = {
        userId: 'user-123',
        role: 'user',
        permissions: ['send_notification', 'read_notification']
      };

      rbacService.removePermission(userContext, 'send_notification');
      expect(userContext.permissions).not.toContain('send_notification');
      expect(userContext.permissions).toContain('read_notification');
    });

    it('should handle removing non-existent permissions gracefully', () => {
      const userContext: UserContext = {
        userId: 'user-123',
        role: 'user',
        permissions: ['send_notification']
      };

      rbacService.removePermission(userContext, 'admin_access');
      expect(userContext.permissions).toHaveLength(1);
      expect(userContext.permissions).toContain('send_notification');
    });
  });
});