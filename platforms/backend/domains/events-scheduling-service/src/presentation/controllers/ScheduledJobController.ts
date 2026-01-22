import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ScheduledJobService } from '../../application/services/ScheduledJobService';
import { ScheduledJob, JobStatus } from '../../domain/models/ScheduledJob';
import { validateRequest } from '../../infrastructure/middleware/ValidationMiddleware';
import { validateJoiRequest } from '../../infrastructure/middleware/JoiValidationMiddleware';
import { requireAuth } from '../../infrastructure/middleware/AuthMiddleware';
import { ValidationError } from '../../infrastructure/errors/CustomErrors';
import { createScheduledJobSchema, updateScheduledJobSchema } from '../../infrastructure/validation/schemas';

interface CreateScheduledJobRequest {
  spec: Record<string, any>;
  idempotencyToken: string;
  scheduledAt: string; // ISO string
}

interface UpdateScheduledJobRequest {
  spec?: Record<string, any>;
  idempotencyToken?: string;
  status?: JobStatus;
  result?: Record<string, any>;
  scheduledAt?: string; // ISO string
  executedAt?: string; // ISO string
}

/**
 * Scheduled Job Controller
 * 
 * This controller handles HTTP requests related to scheduled job management.
 * It provides RESTful endpoints for creating, retrieving, updating, and deleting scheduled jobs.
 * 
 * Key responsibilities:
 * - Handling HTTP requests and responses for scheduled job operations
 * - Request validation and error handling
 * - Authentication and authorization
 * - Data transformation between HTTP and domain models
 */
export class ScheduledJobController {
  /**
   * Constructor
   * @param scheduledJobService - The service for scheduled job business logic
   */
  constructor(private scheduledJobService: ScheduledJobService) {}

  /**
   * Registers all scheduled job-related routes with the Fastify application
   * 
   * @param fastify - The Fastify instance to register routes with
   */
  async registerRoutes(fastify: FastifyInstance<any, any, any, any, any, any, any, any>) {
    // Create scheduled job
    fastify.post('/scheduler/schedule', {
      preHandler: [
        ...requireAuth(),
        validateJoiRequest({
          body: createScheduledJobSchema
        })
      ]
    }, async (request: FastifyRequest<{ Body: CreateScheduledJobRequest }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const job = await this.scheduledJobService.createJob({
          spec: request.body.spec,
          idempotencyToken: request.body.idempotencyToken,
          status: JobStatus.PENDING,
          scheduledAt: new Date(request.body.scheduledAt)
        });
        return reply.status(201).send(job);
      } catch (error: any) {
        if (error instanceof ValidationError) {
          return reply.status(400).send({
            error: {
              code: error.code,
              message: error.message,
              details: error.details
            }
          });
        }
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Get scheduled job by ID
    fastify.get('/scheduler/:id', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const job = await this.scheduledJobService.getJob(request.params.id);
        if (!job) {
          return reply.status(404).send({ error: 'Scheduled job not found' });
        }
        return reply.send(job);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Get scheduled job by idempotency token
    fastify.get('/scheduler/token/:token', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { token: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const job = await this.scheduledJobService.getJobByIdempotencyToken(request.params.token);
        if (!job) {
          return reply.status(404).send({ error: 'Scheduled job not found' });
        }
        return reply.send(job);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Update scheduled job
    fastify.patch('/scheduler/:id', {
      preHandler: [
        validateRequest({
          params: {
            id: { required: true }
          }
        }),
        ...requireAuth(),
        validateJoiRequest({
          body: updateScheduledJobSchema
        })
      ]
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: UpdateScheduledJobRequest }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const job = await this.scheduledJobService.updateJob(request.params.id, {
          spec: request.body.spec,
          idempotencyToken: request.body.idempotencyToken,
          status: request.body.status,
          result: request.body.result,
          scheduledAt: request.body.scheduledAt ? new Date(request.body.scheduledAt) : undefined,
          executedAt: request.body.executedAt ? new Date(request.body.executedAt) : undefined
        });
        return reply.send(job);
      } catch (error: any) {
        if (error instanceof ValidationError) {
          return reply.status(400).send({
            error: {
              code: error.code,
              message: error.message,
              details: error.details
            }
          });
        }
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Delete scheduled job
    fastify.delete('/scheduler/:id', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const result = await this.scheduledJobService.deleteJob(request.params.id);
        if (!result) {
          return reply.status(404).send({ error: 'Scheduled job not found' });
        }
        return reply.send({ message: 'Scheduled job deleted successfully' });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Execute scheduled job
    fastify.post('/scheduler/:id/execute', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const job = await this.scheduledJobService.executeJob(request.params.id);
        return reply.send(job);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Cancel scheduled job
    fastify.post('/scheduler/:id/cancel', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const job = await this.scheduledJobService.cancelJob(request.params.id);
        return reply.send(job);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });

    // Get job status
    fastify.get('/scheduler/:id/status', {
      preHandler: requireAuth()
    }, async (request: FastifyRequest<{ Params: { id: string } }, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
      try {
        const job = await this.scheduledJobService.getJob(request.params.id);
        if (!job) {
          return reply.status(404).send({ error: 'Scheduled job not found' });
        }
        return reply.send({ status: job.status });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Internal Server Error'
          }
        });
      }
    });
  }
}