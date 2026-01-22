import { UserRole, Permission, rolePermissions } from '../../../../src/infrastructure/security/auth-middleware';

describe('Auth Middleware', () => {
  describe('UserRole', () => {
    it('should define all user roles', () => {
      expect(UserRole.USER).toBe('user');
      expect(UserRole.CREATOR).toBe('creator');
      expect(UserRole.BUSINESS).toBe('business');
      expect(UserRole.ADMIN).toBe('admin');
    });
  });

  describe('Permission', () => {
    it('should define all permissions', () => {
      expect(Permission.CREATE_EVENT).toBe('create_event');
      expect(Permission.UPDATE_EVENT).toBe('update_event');
      expect(Permission.DELETE_EVENT).toBe('delete_event');
      expect(Permission.PUBLISH_EVENT).toBe('publish_event');
      expect(Permission.CANCEL_EVENT).toBe('cancel_event');
      expect(Permission.RSVP_TO_EVENT).toBe('rsvp_to_event');
      expect(Permission.CREATE_TICKET).toBe('create_ticket');
      expect(Permission.UPDATE_TICKET).toBe('update_ticket');
      expect(Permission.DELETE_TICKET).toBe('delete_ticket');
      expect(Permission.SCHEDULE_JOB).toBe('schedule_job');
      expect(Permission.EXECUTE_JOB).toBe('execute_job');
    });
  });

  describe('rolePermissions', () => {
    it('should define permissions for USER role', () => {
      expect(rolePermissions[UserRole.USER]).toEqual([
        Permission.RSVP_TO_EVENT
      ]);
    });

    it('should define permissions for CREATOR role', () => {
      expect(rolePermissions[UserRole.CREATOR]).toEqual([
        Permission.CREATE_EVENT,
        Permission.UPDATE_EVENT,
        Permission.RSVP_TO_EVENT,
        Permission.CREATE_TICKET,
        Permission.UPDATE_TICKET
      ]);
    });

    it('should define permissions for BUSINESS role', () => {
      expect(rolePermissions[UserRole.BUSINESS]).toEqual([
        Permission.CREATE_EVENT,
        Permission.UPDATE_EVENT,
        Permission.DELETE_EVENT,
        Permission.PUBLISH_EVENT,
        Permission.CANCEL_EVENT,
        Permission.RSVP_TO_EVENT,
        Permission.CREATE_TICKET,
        Permission.UPDATE_TICKET,
        Permission.DELETE_TICKET,
        Permission.SCHEDULE_JOB
      ]);
    });

    it('should define permissions for ADMIN role', () => {
      expect(rolePermissions[UserRole.ADMIN]).toEqual([
        Permission.CREATE_EVENT,
        Permission.UPDATE_EVENT,
        Permission.DELETE_EVENT,
        Permission.PUBLISH_EVENT,
        Permission.CANCEL_EVENT,
        Permission.RSVP_TO_EVENT,
        Permission.CREATE_TICKET,
        Permission.UPDATE_TICKET,
        Permission.DELETE_TICKET,
        Permission.SCHEDULE_JOB,
        Permission.EXECUTE_JOB
      ]);
    });
  });
});