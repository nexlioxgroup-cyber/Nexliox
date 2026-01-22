// RBAC middleware

import { RBACService, Role } from "../../infrastructure/security/RBACService";

export class RBACMiddleware {
  constructor(private rbacService: RBACService) {}

  async authorize(
    role: Role,
    resource: string,
    action: string,
  ): Promise<boolean> {
    return this.rbacService.hasPermission(role, resource, action);
  }
}
