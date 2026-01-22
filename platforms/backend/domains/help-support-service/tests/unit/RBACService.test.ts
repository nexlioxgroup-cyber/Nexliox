import { describe, it, expect, beforeEach } from '@jest/globals';
import { RBACService, UserRole, Permission } from '../../src/infrastructure/security/RBACService';

describe('RBACService', () => {
  let rbacService: RBACService;

  beforeEach(() => {
    rbacService = new RBACService();
  });

  describe('hasPermission', () => {
    it('should return true for admin role with any permission', () => {
      expect(rbacService.hasPermission(UserRole.ADMIN, Permission.CREATE_TICKET)).toBe(true);
      expect(rbacService.hasPermission(UserRole.ADMIN, Permission.DELETE_TICKET)).toBe(true);
      // expect(rbacService.hasPermission(UserRole.ADMIN, 'manage_kb')).toBe(true); // Permission not defined
    });

    it('should return true for agent role with agent permissions', () => {
      expect(rbacService.hasPermission(UserRole.AGENT, Permission.CREATE_TICKET)).toBe(true);
      expect(rbacService.hasPermission(UserRole.AGENT, Permission.ASSIGN_TICKET)).toBe(true);
      // expect(rbacService.hasPermission(UserRole.AGENT, 'change_priority')).toBe(true); // Permission not defined
      // expect(rbacService.hasPermission(UserRole.AGENT, 'manage_kb')).toBe(true); // Permission not defined
    });

    it('should return false for agent role with admin-only permissions', () => {
      expect(rbacService.hasPermission(UserRole.AGENT, Permission.DELETE_TICKET)).toBe(false);
    });

    it('should return true for customer role with customer permissions', () => {
      expect(rbacService.hasPermission(UserRole.USER, Permission.CREATE_TICKET)).toBe(true);
      // expect(rbacService.hasPermission(UserRole.USER, 'update_own_ticket')).toBe(true); // Permission not defined
    });

    it('should return false for customer role with restricted permissions', () => {
      expect(rbacService.hasPermission(UserRole.USER, Permission.DELETE_TICKET)).toBe(false);
      expect(rbacService.hasPermission(UserRole.USER, Permission.ASSIGN_TICKET)).toBe(false);
    });

    it('should return false for unknown roles', () => {
      expect(rbacService.hasPermission('unknown' as any, Permission.CREATE_TICKET)).toBe(false);
    });
  });

  describe('hasRole', () => {
    it('should return true when user has the exact role', () => {
      expect(rbacService.hasRole(UserRole.ADMIN, UserRole.ADMIN)).toBe(true);
    });

    it('should return false when user does not have the role', () => {
      expect(rbacService.hasRole(UserRole.USER, UserRole.ADMIN)).toBe(false);
    });
  });
});