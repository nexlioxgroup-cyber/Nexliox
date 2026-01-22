import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { RBACService, Role, UserContext } from '../../src/infrastructure/security/RBACService';

describe('RBAC', () => {
  let rbacService: RBACService;

  beforeEach(() => {
    rbacService = new RBACService();
  });

  it('should allow USER role to read search resources', async () => {
    const userContext: UserContext = {
      userId: 'user-123',
      role: Role.USER
    };

    const result = await rbacService.hasPermission(userContext, 'search', 'read');
    expect(result).toBe(true);
  });

  it('should deny USER role to write search resources', async () => {
    const userContext: UserContext = {
      userId: 'user-123',
      role: Role.USER
    };

    const result = await rbacService.hasPermission(userContext, 'search', 'write');
    expect(result).toBe(false);
  });

  it('should allow CREATOR role to index own content', async () => {
    const userContext: UserContext = {
      userId: 'creator-456',
      role: Role.CREATOR
    };

    const result = await rbacService.hasPermission(userContext, 'own_content', 'index');
    expect(result).toBe(true);
  });

  it('should allow ADMIN role full access', async () => {
    const userContext: UserContext = {
      userId: 'admin-789',
      role: Role.ADMIN
    };

    const result1 = await rbacService.hasPermission(userContext, 'search', 'read');
    const result2 = await rbacService.hasPermission(userContext, 'content', 'delete');
    const result3 = await rbacService.hasPermission(userContext, 'admin', 'update');

    expect(result1).toBe(true);
    expect(result2).toBe(true);
    expect(result3).toBe(true);
  });

  it('should allow TENANT_ADMIN role to manage content', async () => {
    const userContext: UserContext = {
      userId: 'tenant-admin-123',
      role: Role.TENANT_ADMIN
    };

    const result1 = await rbacService.hasPermission(userContext, 'content', 'index');
    const result2 = await rbacService.hasPermission(userContext, 'content', 'delete');
    const result3 = await rbacService.hasPermission(userContext, 'content', 'bulk_index');

    expect(result1).toBe(true);
    expect(result2).toBe(true);
    expect(result3).toBe(true);
  });

  it('should deny TENANT_ADMIN role ADMIN full access', async () => {
    const userContext: UserContext = {
      userId: 'tenant-admin-123',
      role: Role.TENANT_ADMIN
    };

    const result = await rbacService.hasPermission(userContext, 'admin', 'delete');
    expect(result).toBe(false);
  });

  it('should allow tenant-specific permissions when tenant ID matches', async () => {
    // Add a tenant-specific permission
    rbacService.addPermission(Role.USER, {
      resource: 'tenant_data',
      action: 'read',
      tenantId: 'tenant-123'
    });

    const userContext: UserContext = {
      userId: 'user-123',
      role: Role.USER,
      tenantId: 'tenant-123'
    };

    const result = await rbacService.hasPermission(userContext, 'tenant_data', 'read');
    expect(result).toBe(true);
  });

  it('should deny tenant-specific permissions when tenant ID does not match', async () => {
    // Add a tenant-specific permission
    rbacService.addPermission(Role.USER, {
      resource: 'tenant_data',
      action: 'read',
      tenantId: 'tenant-123'
    });

    const userContext: UserContext = {
      userId: 'user-456',
      role: Role.USER,
      tenantId: 'tenant-456'
    };

    const result = await rbacService.hasPermission(userContext, 'tenant_data', 'read');
    expect(result).toBe(false);
  });

  it('should allow adding and removing permissions', () => {
    const customPermission = {
      resource: 'custom_resource',
      action: 'custom_action'
    };

    // Add permission
    rbacService.addPermission(Role.USER, customPermission);
    
    // Check that permission was added
    const permissions = rbacService.getPermissions(Role.USER);
    expect(permissions).toContainEqual(customPermission);

    // Remove permission
    rbacService.removePermission(Role.USER, customPermission);
    
    // Check that permission was removed
    const updatedPermissions = rbacService.getPermissions(Role.USER);
    expect(updatedPermissions).not.toContainEqual(customPermission);
  });

  it('should handle non-existent roles gracefully', async () => {
    const userContext: UserContext = {
      userId: 'unknown-123',
      role: 'unknown_role' as Role
    };

    const result = await rbacService.hasPermission(userContext, 'search', 'read');
    expect(result).toBe(false);
  });
});