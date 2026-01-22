export enum Role {
  USER = "user",
  CREATOR = "creator",
  ADMIN = "admin",
}

export interface Permission {
  resource: string;
  action: string;
}

export class RBACService {
  private rolePermissions: Map<Role, Permission[]> = new Map();

  constructor() {
    // Define permissions for each role
    this.rolePermissions.set(Role.USER, [
      { resource: "own_profile", action: "read" },
      { resource: "own_profile", action: "update" },
    ]);

    this.rolePermissions.set(Role.CREATOR, [
      { resource: "own_profile", action: "read" },
      { resource: "own_profile", action: "update" },
      { resource: "schedule", action: "create" },
      { resource: "schedule", action: "read" },
      { resource: "analytics", action: "read" },
      { resource: "payouts", action: "read" },
      { resource: "payouts", action: "create" },
    ]);

    this.rolePermissions.set(Role.ADMIN, [{ resource: "*", action: "*" }]);
  }

  async hasPermission(
    role: Role,
    resource: string,
    action: string,
  ): Promise<boolean> {
    const permissions = this.rolePermissions.get(role);
    if (!permissions) {
      return false;
    }

    // Check for exact match
    const hasExactPermission = permissions.some(
      (perm) => perm.resource === resource && perm.action === action,
    );

    if (hasExactPermission) {
      return true;
    }

    // Check for wildcard permissions
    const hasWildcardResource = permissions.some(
      (perm) => perm.resource === "*" && perm.action === action,
    );

    const hasWildcardAction = permissions.some(
      (perm) => perm.resource === resource && perm.action === "*",
    );

    const hasFullAccess = permissions.some(
      (perm) => perm.resource === "*" && perm.action === "*",
    );

    return hasWildcardResource || hasWildcardAction || hasFullAccess;
  }

  // Middleware function for Fastify
  authorize(requiredRole: Role) {
    return async (request: any, reply: any) => {
      if (!request.user) {
        reply.status(401).send({ error: "Authentication required" });
        return;
      }

      const userRole = request.user.role;

      // Admins can access everything
      if (userRole === Role.ADMIN) {
        return;
      }

      // Check if user has the required role
      if (userRole !== requiredRole) {
        reply.status(403).send({ error: "Insufficient permissions" });
        return;
      }
    };
  }

  // More granular authorization based on resource and action
  authorizeResource(resource: string, action: string) {
    return async (request: any, reply: any) => {
      if (!request.user) {
        reply.status(401).send({ error: "Authentication required" });
        return;
      }

      const userRole = request.user.role;

      // Admins can access everything
      if (userRole === Role.ADMIN) {
        return;
      }

      // Check if user has permission for this resource and action
      const hasPermission = await this.hasPermission(
        userRole as Role,
        resource,
        action,
      );

      if (!hasPermission) {
        reply.status(403).send({ error: "Insufficient permissions" });
        return;
      }
    };
  }
}
