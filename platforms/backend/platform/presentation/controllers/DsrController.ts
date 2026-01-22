import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { CentralizedDsrService, DsrRequest, UserDataExport } from '../../application/services/dsr/CentralizedDsrService';

interface CreateDsrRequest {
  userId: string;
  type: 'export' | 'delete' | 'anonymize' | 'correct';
  reason?: string;
}

interface ProcessDsrRequest {
  requestId: string;
}

interface CorrectionRequest {
  requestId: string;
  corrections: Record<string, any>;
}

/**
 * Controller for Data Subject Request endpoints
 */
export class DsrController {
  private dsrService: CentralizedDsrService;

  constructor(dsrService: CentralizedDsrService) {
    this.dsrService = dsrService;
  }

  /**
   * Register DSR routes
   * @param server Fastify server instance
   */
  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Create a new DSR request
    server.post('/dsr/request', {
      schema: {
        body: {
          type: 'object',
          properties: {
            userId: { type: 'string' },
            type: { type: 'string', enum: ['export', 'delete', 'anonymize', 'correct'] },
            reason: { type: 'string' }
          },
          required: ['userId', 'type']
        }
      }
    }, this.createDsrRequest.bind(this));

    // Get DSR request status
    server.get('/dsr/request/:requestId', {
      schema: {
        params: {
          type: 'object',
          properties: {
            requestId: { type: 'string' }
          },
          required: ['requestId']
        }
      }
    }, this.getDsrRequestStatus.bind(this));

    // Process export request
    server.post('/dsr/export', {
      schema: {
        body: {
          type: 'object',
          properties: {
            requestId: { type: 'string' }
          },
          required: ['requestId']
        }
      }
    }, this.processExportRequest.bind(this));

    // Process deletion request
    server.post('/dsr/delete', {
      schema: {
        body: {
          type: 'object',
          properties: {
            requestId: { type: 'string' }
          },
          required: ['requestId']
        }
      }
    }, this.processDeletionRequest.bind(this));

    // Process anonymization request
    server.post('/dsr/anonymize', {
      schema: {
        body: {
          type: 'object',
          properties: {
            requestId: { type: 'string' }
          },
          required: ['requestId']
        }
      }
    }, this.processAnonymizationRequest.bind(this));

    // Process correction request
    server.post('/dsr/correct', {
      schema: {
        body: {
          type: 'object',
          properties: {
            requestId: { type: 'string' },
            corrections: { type: 'object' }
          },
          required: ['requestId', 'corrections']
        }
      }
    }, this.processCorrectionRequest.bind(this));

    // Cancel DSR request
    server.post('/dsr/cancel', {
      schema: {
        body: {
          type: 'object',
          properties: {
            requestId: { type: 'string' }
          },
          required: ['requestId']
        }
      }
    }, this.cancelDsrRequest.bind(this));
  }

  /**
   * Create a new DSR request
   */
  async createDsrRequest(request: FastifyRequest<{ Body: CreateDsrRequest }>, reply: FastifyReply) {
    try {
      const { userId, type, reason } = request.body;
      
      const dsrRequest = await this.dsrService.createDsrRequest(userId, type, reason);
      reply.status(201).send(dsrRequest);
    } catch (error) {
      reply.status(500).send({ 
        error: 'Failed to create DSR request', 
        details: (error as Error).message 
      });
    }
  }

  /**
   * Get DSR request status
   */
  async getDsrRequestStatus(request: FastifyRequest<{ Params: { requestId: string } }>, reply: FastifyReply) {
    try {
      const { requestId } = request.params;
      
      const dsrRequest = await this.dsrService.getDsrRequestStatus(requestId);
      reply.send(dsrRequest);
    } catch (error) {
      reply.status(404).send({ 
        error: 'DSR request not found', 
        details: (error as Error).message 
      });
    }
  }

  /**
   * Process export request
   */
  async processExportRequest(request: FastifyRequest<{ Body: ProcessDsrRequest }>, reply: FastifyReply) {
    try {
      const { requestId } = request.body;
      
      const exports = await this.dsrService.processExportRequest(requestId);
      reply.send({ 
        requestId, 
        exports,
        processedAt: new Date().toISOString()
      });
    } catch (error) {
      reply.status(500).send({ 
        error: 'Failed to process export request', 
        details: (error as Error).message 
      });
    }
  }

  /**
   * Process deletion request
   */
  async processDeletionRequest(request: FastifyRequest<{ Body: ProcessDsrRequest }>, reply: FastifyReply) {
    try {
      const { requestId } = request.body;
      
      const deletedCount = await this.dsrService.processDeletionRequest(requestId);
      reply.send({ 
        requestId, 
        deletedCount,
        processedAt: new Date().toISOString()
      });
    } catch (error) {
      reply.status(500).send({ 
        error: 'Failed to process deletion request', 
        details: (error as Error).message 
      });
    }
  }

  /**
   * Process anonymization request
   */
  async processAnonymizationRequest(request: FastifyRequest<{ Body: ProcessDsrRequest }>, reply: FastifyReply) {
    try {
      const { requestId } = request.body;
      
      const anonymizedCount = await this.dsrService.processAnonymizationRequest(requestId);
      reply.send({ 
        requestId, 
        anonymizedCount,
        processedAt: new Date().toISOString()
      });
    } catch (error) {
      reply.status(500).send({ 
        error: 'Failed to process anonymization request', 
        details: (error as Error).message 
      });
    }
  }

  /**
   * Process correction request
   */
  async processCorrectionRequest(request: FastifyRequest<{ Body: CorrectionRequest }>, reply: FastifyReply) {
    try {
      const { requestId, corrections } = request.body;
      
      const success = await this.dsrService.processCorrectionRequest(requestId, corrections);
      reply.send({ 
        requestId, 
        success,
        processedAt: new Date().toISOString()
      });
    } catch (error) {
      reply.status(500).send({ 
        error: 'Failed to process correction request', 
        details: (error as Error).message 
      });
    }
  }

  /**
   * Cancel DSR request
   */
  async cancelDsrRequest(request: FastifyRequest<{ Body: ProcessDsrRequest }>, reply: FastifyReply) {
    try {
      const { requestId } = request.body;
      
      const success = await this.dsrService.cancelDsrRequest(requestId);
      if (success) {
        reply.send({ 
          requestId, 
          message: 'DSR request cancelled successfully',
          cancelledAt: new Date().toISOString()
        });
      } else {
        reply.status(400).send({ 
          error: 'Failed to cancel DSR request', 
          message: 'Request not found or already completed'
        });
      }
    } catch (error) {
      reply.status(500).send({ 
        error: 'Failed to cancel DSR request', 
        details: (error as Error).message 
      });
    }
  }
}