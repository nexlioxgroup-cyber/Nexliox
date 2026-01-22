import { Pool } from 'pg';
import { Experiment, ExperimentVariant, UserAssignment, ExperimentResult } from './Experiment';

export class ExperimentRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Get an experiment by ID
   * @param id Experiment ID
   * @returns Experiment or null if not found
   */
  async getExperiment(id: string): Promise<Experiment | null> {
    const query = `
      SELECT id, name, description, enabled, start_date, end_date
      FROM experiments
      WHERE id = $1
    `;
    
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    const variants = await this.getExperimentVariants(id);
    
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      enabled: row.enabled,
      variants,
      startDate: new Date(row.start_date),
      endDate: row.end_date ? new Date(row.end_date) : undefined,
    };
  }

  /**
   * Get variants for an experiment
   * @param experimentId Experiment ID
   * @returns Array of experiment variants
   */
  private async getExperimentVariants(experimentId: string): Promise<ExperimentVariant[]> {
    const query = `
      SELECT id, name, weight, config
      FROM experiment_variants
      WHERE experiment_id = $1
      ORDER BY name
    `;
    
    const values = [experimentId];
    const result = await this.pool.query(query, values);
    
    return result.rows.map(row => ({
      id: row.id,
      name: row.name,
      weight: row.weight,
      config: row.config ? JSON.parse(row.config) : {},
    }));
  }

  /**
   * Get user assignment for an experiment
   * @param userId User ID
   * @param experimentId Experiment ID
   * @returns User assignment or null if not found
   */
  async getUserAssignment(userId: string, experimentId: string): Promise<UserAssignment | null> {
    const query = `
      SELECT user_id, experiment_id, variant_id, assigned_at
      FROM user_experiment_assignments
      WHERE user_id = $1 AND experiment_id = $2
    `;
    
    const values = [userId, experimentId];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      userId: row.user_id,
      experimentId: row.experiment_id,
      variantId: row.variant_id,
      assignedAt: new Date(row.assigned_at),
    };
  }

  /**
   * Assign user to a variant for an experiment
   * @param assignment User assignment
   */
  async assignUser(assignment: UserAssignment): Promise<void> {
    const query = `
      INSERT INTO user_experiment_assignments (user_id, experiment_id, variant_id, assigned_at)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (user_id, experiment_id) DO UPDATE
      SET variant_id = $3, assigned_at = $4
    `;
    
    const values = [
      assignment.userId,
      assignment.experimentId,
      assignment.variantId,
      assignment.assignedAt,
    ];
    
    await this.pool.query(query, values);
  }

  /**
   * Record experiment result
   * @param result Experiment result
   */
  async recordResult(result: ExperimentResult): Promise<void> {
    const query = `
      INSERT INTO experiment_results (experiment_id, variant_id, metric_name, value, timestamp)
      VALUES ($1, $2, $3, $4, $5)
    `;
    
    const values = [
      result.experimentId,
      result.variantId,
      result.metricName,
      result.value,
      result.timestamp,
    ];
    
    await this.pool.query(query, values);
  }

  /**
   * Get experiment results
   * @param experimentId Experiment ID
   * @param metricName Metric name
   * @returns Array of experiment results
   */
  async getResults(experimentId: string, metricName: string): Promise<ExperimentResult[]> {
    const query = `
      SELECT experiment_id, variant_id, metric_name, value, timestamp
      FROM experiment_results
      WHERE experiment_id = $1 AND metric_name = $2
      ORDER BY timestamp
    `;
    
    const values = [experimentId, metricName];
    const result = await this.pool.query(query, values);
    
    return result.rows.map(row => ({
      experimentId: row.experiment_id,
      variantId: row.variant_id,
      metricName: row.metric_name,
      value: row.value,
      timestamp: new Date(row.timestamp),
    }));
  }
}