import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { EphemeralMessageService } from "../../application/services/EphemeralMessageService";

export class EphemeralMessageController {
  constructor(
    private readonly ephemeralMessageService: EphemeralMessageService,
  ) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Create ephemeral blob
    fastify.post("/ephemeral/blobs", this.createEphemeralBlob.bind(this));

    // Get ephemeral blob by ID
    fastify.get("/ephemeral/blobs/:id", this.getEphemeralBlobById.bind(this));

    // Delete expired blobs
    fastify.post(
      "/ephemeral/blobs/cleanup",
      this.deleteExpiredBlobs.bind(this),
    );
  }

  private async createEphemeralBlob(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { storageRef, checksum, size, ttlSeconds } = request.body as any;
      const blob = await this.ephemeralMessageService.createEphemeralBlob(
        storageRef,
        checksum,
        size,
        ttlSeconds,
      );
      reply.code(201).send(blob);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async getEphemeralBlobById(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params as any;
      const blob = await this.ephemeralMessageService.getEphemeralBlobById(id);
      if (blob) {
        reply.send(blob);
      } else {
        reply.code(404).send({ error: "Ephemeral blob not found" });
      }
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async deleteExpiredBlobs(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const count = await this.ephemeralMessageService.deleteExpiredBlobs();
      reply.send({ message: `${count} expired blobs deleted`, count });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }
}
