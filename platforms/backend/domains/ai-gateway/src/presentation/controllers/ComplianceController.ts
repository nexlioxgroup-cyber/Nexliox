import { FastifyInstance, FastifyRequest } from "fastify";
import { DsrComplianceService } from "../../application/compliance/DsrComplianceService";

interface ExportRequest {
  userId: string;
}

interface DeleteRequest {
  userId: string;
}

interface AnonymizeRequest {
  userId: string;
}

interface CheckExistsRequest {
  userId: string;
}

export class ComplianceController {
  constructor(private dsrService: DsrComplianceService) {}

  registerRoutes(fastify: FastifyInstance): void {
    // Export user data
    fastify.get(
      "/compliance/dsr/export",
      async (
        request: FastifyRequest<{ Querystring: ExportRequest }>,
        reply,
      ) => {
        try {
          const { userId } = request.query;
          if (!userId) {
            return reply.status(400).send({ error: "userId is required" });
          }

          const data = await this.dsrService.exportUserData(userId);
          return reply.send({ data, status: "success" });
        } catch (error) {
          console.error("Error exporting user data:", error);
          return reply.status(500).send({ error: "Internal server error" });
        }
      },
    );

    // Delete user data
    fastify.post(
      "/compliance/dsr/delete",
      async (request: FastifyRequest<{ Body: DeleteRequest }>, reply) => {
        try {
          const { userId } = request.body;
          if (!userId) {
            return reply.status(400).send({ error: "userId is required" });
          }

          await this.dsrService.deleteUserData(userId);
          return reply.send({
            status: "success",
            message: "User data deleted successfully",
          });
        } catch (error) {
          console.error("Error deleting user data:", error);
          return reply.status(500).send({ error: "Internal server error" });
        }
      },
    );

    // Anonymize user data
    fastify.post(
      "/compliance/dsr/anonymize",
      async (request: FastifyRequest<{ Body: AnonymizeRequest }>, reply) => {
        try {
          const { userId } = request.body;
          if (!userId) {
            return reply.status(400).send({ error: "userId is required" });
          }

          await this.dsrService.anonymizeUserData(userId);
          return reply.send({
            status: "success",
            message: "User data anonymized successfully",
          });
        } catch (error) {
          console.error("Error anonymizing user data:", error);
          return reply.status(500).send({ error: "Internal server error" });
        }
      },
    );

    // Check if user data exists
    fastify.get(
      "/compliance/dsr/exists",
      async (
        request: FastifyRequest<{ Querystring: CheckExistsRequest }>,
        reply,
      ) => {
        try {
          const { userId } = request.query;
          if (!userId) {
            return reply.status(400).send({ error: "userId is required" });
          }

          const exists = await this.dsrService.checkUserDataExists(userId);
          return reply.send({ exists, status: "success" });
        } catch (error) {
          console.error("Error checking user data existence:", error);
          return reply.status(500).send({ error: "Internal server error" });
        }
      },
    );
  }
}
