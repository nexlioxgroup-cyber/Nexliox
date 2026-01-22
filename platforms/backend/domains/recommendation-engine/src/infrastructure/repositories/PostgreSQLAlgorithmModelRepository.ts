import { Pool } from 'pg';
import { AlgorithmModel, ModelStatus } from '../../domain/models/AlgorithmModel';
import { AlgorithmModelRepository } from '../../domain/repositories/AlgorithmModelRepository';

export class PostgreSQLAlgorithmModelRepository implements AlgorithmModelRepository {
  constructor(private readonly db: Pool) {}

  async findById(id: string): Promise<AlgorithmModel | null> {
    const query = `
      SELECT id, name, version, description, status, accuracy, training_data_size, last_trained_at, created_at, updated_at
      FROM algorithm_models
      WHERE id = $1
    `;
    
    const result = await this.db.query(query, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      version: row.version,
      description: row.description,
      status: row.status as ModelStatus,
      accuracy: row.accuracy,
      trainingDataSize: row.training_data_size,
      lastTrainedAt: new Date(row.last_trained_at),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async findByName(name: string): Promise<AlgorithmModel[]> {
    const query = `
      SELECT id, name, version, description, status, accuracy, training_data_size, last_trained_at, created_at, updated_at
      FROM algorithm_models
      WHERE name = $1
      ORDER BY version DESC
    `;
    
    const result = await this.db.query(query, [name]);
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      version: row.version,
      description: row.description,
      status: row.status as ModelStatus,
      accuracy: row.accuracy,
      trainingDataSize: row.training_data_size,
      lastTrainedAt: new Date(row.last_trained_at),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }));
  }

  async findByStatus(status: ModelStatus): Promise<AlgorithmModel[]> {
    const query = `
      SELECT id, name, version, description, status, accuracy, training_data_size, last_trained_at, created_at, updated_at
      FROM algorithm_models
      WHERE status = $1
      ORDER BY created_at DESC
    `;
    
    const result = await this.db.query(query, [status]);
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      version: row.version,
      description: row.description,
      status: row.status as ModelStatus,
      accuracy: row.accuracy,
      trainingDataSize: row.training_data_size,
      lastTrainedAt: new Date(row.last_trained_at),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    }));
  }

  async findActiveModels(): Promise<AlgorithmModel[]> {
    return this.findByStatus(ModelStatus.ACTIVE);
  }

  async save(model: AlgorithmModel): Promise<AlgorithmModel> {
    const query = `
      INSERT INTO algorithm_models (id, name, version, description, status, accuracy, training_data_size, last_trained_at, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, name, version, description, status, accuracy, training_data_size, last_trained_at, created_at, updated_at
    `;
    
    const result = await this.db.query(query, [
      model.id,
      model.name,
      model.version,
      model.description,
      model.status,
      model.accuracy,
      model.trainingDataSize,
      model.lastTrainedAt,
      model.createdAt,
      model.updatedAt
    ]);
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      version: row.version,
      description: row.description,
      status: row.status as ModelStatus,
      accuracy: row.accuracy,
      trainingDataSize: row.training_data_size,
      lastTrainedAt: new Date(row.last_trained_at),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async update(model: AlgorithmModel): Promise<AlgorithmModel> {
    const query = `
      UPDATE algorithm_models
      SET name = $2, version = $3, description = $4, status = $5, accuracy = $6, training_data_size = $7, last_trained_at = $8, updated_at = $9
      WHERE id = $1
      RETURNING id, name, version, description, status, accuracy, training_data_size, last_trained_at, created_at, updated_at
    `;
    
    const result = await this.db.query(query, [
      model.id,
      model.name,
      model.version,
      model.description,
      model.status,
      model.accuracy,
      model.trainingDataSize,
      model.lastTrainedAt,
      model.updatedAt
    ]);
    
    if (result.rows.length === 0) {
      throw new Error(`AlgorithmModel with id ${model.id} not found`);
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      name: row.name,
      version: row.version,
      description: row.description,
      status: row.status as ModelStatus,
      accuracy: row.accuracy,
      trainingDataSize: row.training_data_size,
      lastTrainedAt: new Date(row.last_trained_at),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at)
    };
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM algorithm_models WHERE id = $1';
    await this.db.query(query, [id]);
  }
}