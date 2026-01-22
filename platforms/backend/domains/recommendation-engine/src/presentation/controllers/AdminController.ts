import { FastifyRequest, FastifyReply, FastifyInstance } from 'fastify';
import { AlgorithmModelRepository } from '../../domain/repositories/AlgorithmModelRepository';
import { AlgorithmModelEntity, ModelStatus } from '../../domain/models/AlgorithmModel';

export class AdminController {
  constructor(
    private readonly algorithmModelRepository: AlgorithmModelRepository
  ) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.get('/admin/models', this.getModels.bind(this));
    app.post('/admin/models', this.createModel.bind(this));
    app.put('/admin/models/:id', this.updateModel.bind(this));
    app.delete('/admin/models/:id', this.deleteModel.bind(this));
  }

  async getModels(req: FastifyRequest, res: FastifyReply): Promise<void> {
    try {
      const models = await this.algorithmModelRepository.findActiveModels();
      res.status(200).send({
        success: true,
        data: models
      });
    } catch (error) {
      res.status(500).send({
        success: false,
        error: 'Failed to retrieve models'
      });
    }
  }

  async createModel(req: FastifyRequest, res: FastifyReply): Promise<void> {
    try {
      const { name, version, description, accuracy, trainingDataSize } = req.body as any;
      
      const model = AlgorithmModelEntity.create(
        name,
        version,
        description,
        accuracy,
        trainingDataSize
      );
      
      const savedModel = await this.algorithmModelRepository.save(model);
      
      res.status(201).send({
        success: true,
        data: savedModel
      });
    } catch (error) {
      res.status(500).send({
        success: false,
        error: 'Failed to create model'
      });
    }
  }

  async updateModel(req: FastifyRequest, res: FastifyReply): Promise<void> {
    try {
      const { id } = req.params as any;
      const updates = req.body as any;
      
      const existingModel = await this.algorithmModelRepository.findById(id);
      if (!existingModel) {
        res.status(404).send({
          success: false,
          error: 'Model not found'
        });
        return;
      }
      
      // Update model properties
      if (updates.name) existingModel.name = updates.name;
      if (updates.version) existingModel.version = updates.version;
      if (updates.description) existingModel.description = updates.description;
      if (updates.accuracy !== undefined) existingModel.accuracy = updates.accuracy;
      if (updates.trainingDataSize !== undefined) existingModel.trainingDataSize = updates.trainingDataSize;
      if (updates.status) existingModel.status = updates.status as ModelStatus;
      
      const updatedModel = await this.algorithmModelRepository.update(existingModel);
      
      res.status(200).send({
        success: true,
        data: updatedModel
      });
    } catch (error) {
      res.status(500).send({
        success: false,
        error: 'Failed to update model'
      });
    }
  }

  async deleteModel(req: FastifyRequest, res: FastifyReply): Promise<void> {
    try {
      const { id } = req.params as any;
      
      await this.algorithmModelRepository.delete(id);
      
      res.status(200).send({
        success: true,
        message: 'Model deleted successfully'
      });
    } catch (error) {
      res.status(500).send({
        success: false,
        error: 'Failed to delete model'
      });
    }
  }
}