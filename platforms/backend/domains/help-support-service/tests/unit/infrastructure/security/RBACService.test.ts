import { describe, it, expect, beforeEach } from '@jest/globals';
import { RBACService, UserRole, Permission, rolePermissions } from '../../../../src/infrastructure/security/RBACService';

describe('RBACService', () => {
  let rbacService: RBACService;

  beforeEach(() => {
    rbacService = new RBACService();
  });

  describe('hasPermission', () => {
    it('should grant permissions to users with appropriate roles', async () => {
      // Admin should have all permissions
      expect(await rbacService.hasPermission(UserRole.ADMIN, Permission.CREATE_TICKET)).toBe(true);
      expect(await rbacService.hasPermission(UserRole.ADMIN, Permission.CREATE_SLA_POLICY)).toBe(true);
      expect(await rbacService.hasPermission(UserRole.ADMIN, Permission.EXPORT_AUDIT_LOG)).toBe(true);

      // Supervisor should have most permissions but not all admin permissions
      expect(await rbacService.hasPermission(UserRole.SUPERVISOR, Permission.CREATE_TICKET)).toBe(true);
      expect(await rbacService.hasPermission(UserRole.SUPERVISOR, Permission.ASSIGN_TICKET)).toBe(true);
      expect(await rbacService.hasPermission(UserRole.SUPERVISOR, Permission.CREATE_SLA_POLICY)).toBe(false);

      // Agent should have limited permissions
      expect(await rbacService.hasPermission(UserRole.AGENT, Permission.CREATE_TICKET)).toBe(true);
      expect(await rbacService.hasPermission(UserRole.AGENT, Permission.ASSIGN_TICKET)).toBe(false);
      expect(await rbacService.hasPermission(UserRole.AGENT, Permission.EXPORT_AUDIT_LOG)).toBe(false);

      // User should have very limited permissions
      expect(await rbacService.hasPermission(UserRole.USER, Permission.CREATE_TICKET)).toBe(true);
      expect(await rbacService.hasPermission(UserRole.USER, Permission.ASSIGN_TICKET)).toBe(false);
      expect(await rbacService.hasPermission(UserRole.USER, Permission.EXPORT_AUDIT_LOG)).toBe(false);
    });
  });

  describe('hasAnyPermission', () => {
    it('should return true if user has any of the specified permissions', async () => {
      // User should have CREATE_TICKET permission
      const userPermissions = [
        Permission.CREATE_TICKET,
        Permission.ASSIGN_TICKET,
        Permission.UPDATE_TICKET
      ];

      expect(await rbacService.hasAnyPermission(UserRole.USER, userPermissions)).toBe(true);

      // User should not have ASSIGN_TICKET or UPDATE_TICKET permissions
      const restrictedPermissions = [
        Permission.ASSIGN_TICKET,
        Permission.UPDATE_TICKET
      ];

      expect(await rbacService.hasAnyPermission(UserRole.USER, restrictedPermissions)).toBe(false);
    });
  });

  describe('hasAllPermissions', () => {
    it('should return true if user has all of the specified permissions', async () => {
      // User should have both CREATE_TICKET and READ_TICKET permissions
      const userPermissions = [
        Permission.CREATE_TICKET,
        Permission.READ_TICKET
      ];

      expect(await rbacService.hasAllPermissions(UserRole.USER, userPermissions)).toBe(true);

      // User should not have all of these permissions
      const mixedPermissions = [
        Permission.CREATE_TICKET,
        Permission.ASSIGN_TICKET
      ];

      expect(await rbacService.hasAllPermissions(UserRole.USER, mixedPermissions)).toBe(false);
    });
  });

  describe('Role hierarchy', () => {
    it('should respect role hierarchy for permissions', async () => {
      // ADMIN should have all permissions that SUPERVISOR has
      const supervisorPermissions = rolePermissions[UserRole.SUPERVISOR];
      
      for (const permission of supervisorPermissions) {
        expect(await rbacService.hasPermission(UserRole.ADMIN, permission)).toBe(true);
      }

      // SUPERVISOR should have all permissions that AGENT has
      const agentPermissions = rolePermissions[UserRole.AGENT];
      
      for (const permission of agentPermissions) {
        expect(await rbacService.hasPermission(UserRole.SUPERVISOR, permission)).toBe(true);
      }

      // AGENT should have all permissions that USER has
      const userPermissions = rolePermissions[UserRole.USER];
      
      for (const permission of userPermissions) {
        expect(await rbacService.hasPermission(UserRole.AGENT, permission)).toBe(true);
      }
    });
  });
});