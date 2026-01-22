export enum UserRole {
  USER = 'user',
  CREATOR = 'creator',
  BUSINESS = 'business',
  ADMIN = 'admin'
}

export enum Permission {
  CREATE_EVENT = 'create_event',
  UPDATE_EVENT = 'update_event',
  DELETE_EVENT = 'delete_event',
  PUBLISH_EVENT = 'publish_event',
  CANCEL_EVENT = 'cancel_event',
  RSVP_TO_EVENT = 'rsvp_to_event',
  CREATE_TICKET = 'create_ticket',
  UPDATE_TICKET = 'update_ticket',
  DELETE_TICKET = 'delete_ticket',
  SCHEDULE_JOB = 'schedule_job',
  EXECUTE_JOB = 'execute_job'
}

export const rolePermissions = {
  [UserRole.USER]: [
    Permission.RSVP_TO_EVENT
  ],
  [UserRole.CREATOR]: [
    Permission.CREATE_EVENT,
    Permission.UPDATE_EVENT,
    Permission.RSVP_TO_EVENT,
    Permission.CREATE_TICKET,
    Permission.UPDATE_TICKET
  ],
  [UserRole.BUSINESS]: [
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
  ],
  [UserRole.ADMIN]: [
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
  ]
};