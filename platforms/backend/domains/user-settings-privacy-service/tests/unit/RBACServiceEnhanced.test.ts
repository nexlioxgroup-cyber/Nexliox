import { RBACService, PREDEFINED_ROLES } from '../../src/application/services/RBACService';

// Mock Redis client
const mockRedisClient = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  exists: jest.fn()
};

describe('RBACService - Enhanced Tests', () => {
  let rbacService: RBACService;

  beforeEach(() => {
    rbacService = new RBACService(mockRedisClient as any);
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('can', () => {
    it('should deny access when MFA is required but not provided', async () => {
      const userId = 'user-123';
      
      // Mock user roles
      mockRedisClient.get.mockResolvedValue(JSON.stringify(['dsr_admin']));
      
      const result = await rbacService.can(userId, 'delete', 'dsr', {}, false);
      
      expect(result).toBe(false);
    });

    it('should allow access when MFA is required and provided', async () => {
      const userId = 'user-123';
      
      // Mock user roles
      mockRedisClient.get.mockResolvedValue(JSON.stringify(['dsr_admin']));
      
      const result = await rbacService.can(userId, 'delete', 'dsr', {}, true);
      
      expect(result).toBe(true);
    });

    it('should allow access for non-MFA operations without MFA', async () => {
      const userId = 'user-123';
      
      // Mock user roles
      mockRedisClient.get.mockResolvedValue(JSON.stringify(['user']));
      
      const result = await rbacService.can(userId, 'read', 'dsr', { owner: true }, false);
      
      expect(result).toBe(true);
    });
  });

  describe('canProcessDSR', () => {
    it('should deny destructive DSR operations without MFA', async () => {
      const userId = 'admin-123';
      const targetUserId = 'user-456';
      
      // Mock user roles
      mockRedisClient.get.mockResolvedValue(JSON.stringify(['dsr_admin']));
      
      const result = await rbacService.canProcessDSR(userId, targetUserId, 'delete', false);
      
      expect(result).toBe(false);
    });

    it('should allow destructive DSR operations with MFA', async () => {
      const userId = 'admin-123';
      const targetUserId = 'user-456';
      
      // Mock user roles
      mockRedisClient.get.mockResolvedValue(JSON.stringify(['dsr_admin']));
      
      const result = await rbacService.canProcessDSR(userId, targetUserId, 'delete', true);
      
      expect(result).toBe(true);
    });

    it('should block delete operations when legal hold is in place', async () => {
      const userId = 'admin-123';
      const targetUserId = 'user-456';
      
      // Mock user roles
      mockRedisClient.get.mockResolvedValueOnce(JSON.stringify(['dsr_admin']));
      // Mock legal hold
      mockRedisClient.get.mockResolvedValueOnce('legal-hold-reason');
      
      const result = await rbacService.canProcessDSR(userId, targetUserId, 'delete', true);
      
      expect(result).toBe(false);
    });

    it('should allow export operations without MFA', async () => {
      const userId = 'processor-123';
      const targetUserId = 'user-456';
      
      // Mock user roles
      mockRedisClient.get.mockResolvedValue(JSON.stringify(['dsr_processor']));
      
      const result = await rbacService.canProcessDSR(userId, targetUserId, 'export', false);
      
      expect(result).toBe(true);
    });
  });

  describe('PREDEFINED_ROLES', () => {
    it('should have MFA requirements for admin roles', () => {
      const adminRole = PREDEFINED_ROLES.admin;
      expect(adminRole.permissions.some(p => p.requiresMFA)).toBe(true);
      
      const dsrAdminRole = PREDEFINED_ROLES.dsr_admin;
      expect(dsrAdminRole.permissions.some(p => p.requiresMFA)).toBe(true);
    });

    it('should have MFA requirements for compliance roles', () => {
      const complianceRole = PREDEFINED_ROLES.compliance_officer;
      expect(complianceRole.permissions.some(p => p.requiresMFA)).toBe(true);
    });

    it('should have MFA requirements for destructive operations', () => {
      const dsrProcessorRole = PREDEFINED_ROLES.dsr_processor;
      const deleteUserPermission = dsrProcessorRole.permissions.find(p => p.action === 'delete');
      expect(deleteUserPermission?.requiresMFA).toBe(true);
    });

    it('should not require MFA for read-only operations', () => {
      const userRole = PREDEFINED_ROLES.user;
      const readPermission = userRole.permissions.find(p => p.action === 'read');
      expect(readPermission?.requiresMFA).toBeUndefined();
    });
  });

  describe('assignRole', () => {
    it('should assign role to user', async () => {
      const userId = 'user-123';
      const role = 'dsr_processor';
      
      mockRedisClient.get.mockResolvedValue(JSON.stringify(['user']));
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await rbacService.assignRole(userId, role);
      
      expect(result).toBe(true);
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `roles:${userId}`,
        JSON.stringify(['user', role])
      );
    });

    it('should reject unknown roles', async () => {
      const userId = 'user-123';
      const role = 'unknown-role';
      
      await expect(rbacService.assignRole(userId, role))
        .rejects
        .toThrow('Unknown role: unknown-role');
    });
  });

  describe('revokeRole', () => {
    it('should revoke role from user', async () => {
      const userId = 'user-123';
      const role = 'dsr_processor';
      
      mockRedisClient.get.mockResolvedValue(JSON.stringify(['user', role]));
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await rbacService.revokeRole(userId, role);
      
      expect(result).toBe(true);
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `roles:${userId}`,
        JSON.stringify(['user'])
      );
    });
  });
});