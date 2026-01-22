export enum UserRole {
  USER = 'user',
  EXPERT = 'expert',
  MODERATOR = 'moderator',
  ADMIN = 'admin'
}

export enum Permission {
  // Question permissions
  CREATE_QUESTION = 'create_question',
  READ_QUESTION = 'read_question',
  UPDATE_OWN_QUESTION = 'update_own_question',
  UPDATE_ANY_QUESTION = 'update_any_question',
  DELETE_OWN_QUESTION = 'delete_own_question',
  DELETE_ANY_QUESTION = 'delete_any_question',
  
  // Answer permissions
  CREATE_ANSWER = 'create_answer',
  READ_ANSWER = 'read_answer',
  UPDATE_OWN_ANSWER = 'update_own_answer',
  UPDATE_ANY_ANSWER = 'update_any_answer',
  DELETE_OWN_ANSWER = 'delete_own_answer',
  DELETE_ANY_ANSWER = 'delete_any_answer',
  ACCEPT_ANSWER = 'accept_answer',
  VOTE_ANSWER = 'vote_answer',
  
  // Topic permissions
  CREATE_TOPIC = 'create_topic',
  READ_TOPIC = 'read_topic',
  UPDATE_TOPIC = 'update_topic',
  DELETE_TOPIC = 'delete_topic',
  FOLLOW_TOPIC = 'follow_topic',
  
  // Reputation permissions
  READ_REPUTATION = 'read_reputation',
  UPDATE_REPUTATION = 'update_reputation',
  
  // Admin permissions
  MANAGE_USERS = 'manage_users',
  MANAGE_SYSTEM = 'manage_system'
}

export const rolePermissions = {
  [UserRole.USER]: [
    Permission.CREATE_QUESTION,
    Permission.READ_QUESTION,
    Permission.UPDATE_OWN_QUESTION,
    Permission.DELETE_OWN_QUESTION,
    Permission.CREATE_ANSWER,
    Permission.READ_ANSWER,
    Permission.UPDATE_OWN_ANSWER,
    Permission.DELETE_OWN_ANSWER,
    Permission.VOTE_ANSWER,
    Permission.READ_TOPIC,
    Permission.FOLLOW_TOPIC,
    Permission.READ_REPUTATION
  ],
  
  [UserRole.EXPERT]: [
    Permission.CREATE_QUESTION,
    Permission.READ_QUESTION,
    Permission.UPDATE_OWN_QUESTION,
    Permission.DELETE_OWN_QUESTION,
    Permission.CREATE_ANSWER,
    Permission.READ_ANSWER,
    Permission.UPDATE_OWN_ANSWER,
    Permission.DELETE_OWN_ANSWER,
    Permission.VOTE_ANSWER,
    Permission.ACCEPT_ANSWER,
    Permission.READ_TOPIC,
    Permission.FOLLOW_TOPIC,
    Permission.READ_REPUTATION
  ],
  
  [UserRole.MODERATOR]: [
    Permission.CREATE_QUESTION,
    Permission.READ_QUESTION,
    Permission.UPDATE_OWN_QUESTION,
    Permission.DELETE_OWN_QUESTION,
    Permission.UPDATE_ANY_QUESTION,
    Permission.DELETE_ANY_QUESTION,
    Permission.CREATE_ANSWER,
    Permission.READ_ANSWER,
    Permission.UPDATE_OWN_ANSWER,
    Permission.DELETE_OWN_ANSWER,
    Permission.UPDATE_ANY_ANSWER,
    Permission.DELETE_ANY_ANSWER,
    Permission.VOTE_ANSWER,
    Permission.ACCEPT_ANSWER,
    Permission.READ_TOPIC,
    Permission.UPDATE_TOPIC,
    Permission.DELETE_TOPIC,
    Permission.FOLLOW_TOPIC,
    Permission.READ_REPUTATION
  ],
  
  [UserRole.ADMIN]: [
    Permission.CREATE_QUESTION,
    Permission.READ_QUESTION,
    Permission.UPDATE_OWN_QUESTION,
    Permission.DELETE_OWN_QUESTION,
    Permission.UPDATE_ANY_QUESTION,
    Permission.DELETE_ANY_QUESTION,
    Permission.CREATE_ANSWER,
    Permission.READ_ANSWER,
    Permission.UPDATE_OWN_ANSWER,
    Permission.DELETE_OWN_ANSWER,
    Permission.UPDATE_ANY_ANSWER,
    Permission.DELETE_ANY_ANSWER,
    Permission.VOTE_ANSWER,
    Permission.ACCEPT_ANSWER,
    Permission.CREATE_TOPIC,
    Permission.READ_TOPIC,
    Permission.UPDATE_TOPIC,
    Permission.DELETE_TOPIC,
    Permission.FOLLOW_TOPIC,
    Permission.READ_REPUTATION,
    Permission.UPDATE_REPUTATION,
    Permission.MANAGE_USERS,
    Permission.MANAGE_SYSTEM
  ]
};

export class RBACService {
  async hasPermission(role: UserRole, permission: Permission): Promise<boolean> {
    const permissions = rolePermissions[role];
    if (!permissions) {
      return false;
    }
    return permissions.includes(permission);
  }

  async hasAnyPermission(role: UserRole, permissions: Permission[]): Promise<boolean> {
    for (const permission of permissions) {
      if (await this.hasPermission(role, permission)) {
        return true;
      }
    }
    return false;
  }

  async hasAllPermissions(role: UserRole, permissions: Permission[]): Promise<boolean> {
    for (const permission of permissions) {
      if (!await this.hasPermission(role, permission)) {
        return false;
      }
    }
    return true;
  }
  
  // This method is no longer needed as we get the user role from the JWT token
  // Keeping it for backward compatibility but it will not be used
  getUserRole(userId: string): UserRole {
    // In a real implementation, this would fetch the user's role from the database
    // For now, we'll simulate role assignment
    if (userId.includes('admin')) {
      return UserRole.ADMIN;
    } else if (userId.includes('mod')) {
      return UserRole.MODERATOR;
    } else if (userId.includes('expert')) {
      return UserRole.EXPERT;
    } else {
      return UserRole.USER;
    }
  }
}