import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { ModelService } from "../../application/services/ModelService";
import { FeatureFlagService } from "../../application/services/FeatureFlagService";

interface RegisterModelBody {
  provider: string;
  modelName: string;
  version: string;
}

interface UpdateDriftScoreBody {
  driftScore: number;
}

export class ModelController {
  private modelService: ModelService;

  constructor() {
    // Create a FeatureFlagService instance to pass to ModelService
    const featureFlagService = new FeatureFlagService();
    this.modelService = new ModelService(featureFlagService);
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    server.post("/models", this.registerModel.bind(this));
    server.get("/models/:id", this.getModel.bind(this));
    server.get("/models", this.getAllModels.bind(this));
    server.put("/models/:id/drift", this.updateDriftScore.bind(this));
    server.get("/models/:id/drift", this.detectModelDrift.bind(this));
  }

  async registerModel(
    request: FastifyRequest<{ Body: RegisterModelBody }>,
    reply: FastifyReply,
  ) {
    try {
      const { provider, modelName, version } = request.body;
      const model = this.modelService.registerModel(
        provider,
        modelName,
        version,
      );
      reply.status(201).send(model);
    } catch (error) {
      reply
        .status(500)
        .send({
          error: "Failed to register model",
          details: (error as Error).message,
        });
    }
  }

  async getModel(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const model = this.modelService.getModel(id);

      if (!model) {
        reply.status(404).send({ error: "Model not found" });
        return;
      }

      reply.send(model);
    } catch (error) {
      reply
        .status(500)
        .send({
          error: "Failed to retrieve model",
          details: (error as Error).message,
        });
    }
  }

  async getAllModels(request: FastifyRequest, reply: FastifyReply) {
    try {
      const models = this.modelService.getAllModels();
      reply.send(models);
    } catch (error) {
      reply
        .status(500)
        .send({
          error: "Failed to retrieve models",
          details: (error as Error).message,
        });
    }
  }

  async updateDriftScore(
    request: FastifyRequest<{
      Params: { id: string };
      Body: UpdateDriftScoreBody;
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const { driftScore } = request.body;

      this.modelService.updateDriftScore(id, driftScore);

      reply.send({ message: "Drift score updated successfully" });
    } catch (error) {
      reply
        .status(500)
        .send({
          error: "Failed to update drift score",
          details: (error as Error).message,
        });
    }
  }

  async detectModelDrift(
    request: FastifyRequest<{
      Params: { id: string };
      Querystring: { threshold?: string };
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const threshold = request.query.threshold
        ? parseFloat(request.query.threshold)
        : 0.2;

      const isDrifted = this.modelService.detectModelDrift(id, threshold);

      reply.send({ isDrifted, threshold });
    } catch (error) {
      reply
        .status(500)
        .send({
          error: "Failed to detect model drift",
          details: (error as Error).message,
        });
    }
  }
}
