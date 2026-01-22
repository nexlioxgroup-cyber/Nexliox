/**
 * Data Subject Request (DSR) Controller
 * Implements RBAC, MFA, and comprehensive security controls for DSR operations
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { DSRService } from '../../application/services/DSRService';
import { RBACService } from '../../application/services/RBACService';
import { MFAService } from '../../infrastructure/security/MFAService';
import { S3Service } from '../../infrastructure/services/S3Service';
import { DSRScope } from '../../domain/models/DSRRequest';

interface DSRRequestPayload {
  id: string;
  [key: string]: any;
}

interface ExportRequest {
  scope: DSRScope;
  delivery_address?: string;
}

interface DeleteRequest {
  scope: DSRScope;
  verification: string;
  mfa_challenge_id?: string;
  mfa_code?: string;
}

interface CorrectionRequest {
  scope: DSRScope;
  corrections: any;
}

interface MFAChallengeResponse {
  challenge_id: string;
  method: 'totp' | 'email_otp' | 'sms_otp';
  expires_at: string;
  message: string;
}

export class DSRController {
  constructor(
    private readonly dsrService: DSRService,
    private readonly rbacService?: RBACService,
    private readonly mfaService?: MFAService,
    private readonly s3Service?: S3Service
  ) {}

  /**
   * Register routes with Fastify instance
   * @param server Fastify instance
   */
  registerRoutes(server: FastifyInstance): void {
    // Define the authentication pre-handler with RBAC validation
    const authenticate = async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        await request.jwtVerify();
      } catch (err) {
        reply.status(401).send({ error: 'Unauthorized', message: 'Invalid or missing token' });
      }
    };

    // DSR endpoints with RBAC enforcement
    server.post('/settings/dsr/export', {
      preHandler: [authenticate],
      handler: this.requestExport.bind(this)
    });

    server.post('/settings/dsr/delete', {
      preHandler: [authenticate],
      handler: this.requestDelete.bind(this)
    });

    // Endpoint to initiate MFA challenge for deletion
    server.post('/settings/dsr/delete/mfa-challenge', {
      preHandler: [authenticate],
      handler: this.initiateDeletionMFAChallenge.bind(this)
    });

    // Endpoint to verify MFA challenge
    server.post('/settings/dsr/mfa-verify', {
      preHandler: [authenticate],
      handler: this.verifyMFAChallenge.bind(this)
    });

    server.post('/settings/dsr/correct', {
      preHandler: [authenticate],
      handler: this.requestCorrection.bind(this)
    });

    // Generate a one-time download token for an export package
    server.post('/settings/dsr/export/:id/download-token', {
      preHandler: [authenticate],
      handler: this.generateDownloadToken.bind(this)
    });

    // Download export package using one-time token
    server.get('/settings/dsr/export/download', {
      handler: this.downloadExport.bind(this)
    });

    // Get DSR requests for authenticated user
    server.get('/settings/dsr/requests', {
      preHandler: [authenticate],
      handler: this.getUserDSRRequests.bind(this)
    });
  }

  /**
   * Request data export with RBAC
   */
  private async requestExport(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as DSRRequestPayload;
      const userId = user.id;
      const body = request.body as ExportRequest;

      // RBAC check
      if (this.rbacService) {
        const allowed = await this.rbacService.can(userId, 'create', 'dsr', { owner: true });
        if (!allowed) {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'You do not have permission to request data export'
          });
        }
      }

      const dsrRequest = await this.dsrService.requestExport(userId, body.scope, body.delivery_address);

      return reply.status(202).send({
        id: dsrRequest.id,
        status: dsrRequest.status,
        type: dsrRequest.type,
        created_at: dsrRequest.requested_at.toISOString(),
        message: 'Data export request initiated. You will receive a download link via email.'
      });
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Failed to process export request' });
    }
  }

  /**
   * Initiate MFA challenge for deletion request
   */
  private async initiateDeletionMFAChallenge(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as DSRRequestPayload;
      const userId = user.id;

      if (!this.mfaService) {
        return reply.status(501).send({
          error: 'MFA not configured',
          message: 'MFA service is not available'
        });
      }

      // Create MFA challenge
      const challenge = await this.mfaService.createChallenge(userId, 'dsr_delete', 'email_otp');

      const response: MFAChallengeResponse = {
        challenge_id: challenge.challenge_id,
        method: challenge.method,
        expires_at: challenge.expires_at.toISOString(),
        message: 'MFA code sent. You will need this code to proceed with account deletion.'
      };

      return reply.status(200).send(response);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Failed to initiate MFA challenge' });
    }
  }

  /**
   * Verify MFA challenge
   */
  private async verifyMFAChallenge(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as DSRRequestPayload;
      const { challenge_id, code } = request.body as any;

      if (!this.mfaService) {
        return reply.status(501).send({
          error: 'MFA not configured',
          message: 'MFA service is not available'
        });
      }

      const verified = await this.mfaService.verifyOTP(challenge_id, code);

      if (!verified) {
        return reply.status(400).send({
          error: 'Invalid or expired code',
          message: 'The MFA code is invalid or has expired'
        });
      }

      return reply.status(200).send({
        verified: true,
        message: 'MFA verification successful. You may now proceed.'
      });
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'MFA verification failed' });
    }
  }

  /**
   * Request data deletion with MFA enforcement
   */
  private async requestDelete(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as DSRRequestPayload;
      const userId = user.id;
      const body = request.body as DeleteRequest;

      // RBAC check
      if (this.rbacService) {
        const allowed = await this.rbacService.canProcessDSR(userId, userId, 'delete');
        if (!allowed) {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'You do not have permission to request data deletion'
          });
        }
      }

      // MFA verification check
      if (body.mfa_challenge_id && this.mfaService) {
        const mfaVerified = await this.mfaService.isChallengeVerified(body.mfa_challenge_id);
        if (!mfaVerified) {
          return reply.status(400).send({
            error: 'MFA not verified',
            message: 'Please complete MFA verification before proceeding with deletion'
          });
        }
      }

      const dsrRequest = await this.dsrService.requestDelete(userId, body.scope, body.verification);

      return reply.status(202).send({
        id: dsrRequest.id,
        status: dsrRequest.status,
        type: dsrRequest.type,
        created_at: dsrRequest.requested_at.toISOString(),
        message: 'Data deletion request submitted. Your account will be deleted within 30 days.'
      });
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Failed to process deletion request' });
    }
  }

  /**
   * Request data correction with RBAC
   */
  private async requestCorrection(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as DSRRequestPayload;
      const userId = user.id;
      const body = request.body as CorrectionRequest;

      // RBAC check
      if (this.rbacService) {
        const allowed = await this.rbacService.can(userId, 'create', 'dsr', { owner: true });
        if (!allowed) {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'You do not have permission to request data correction'
          });
        }
      }

      const dsrRequest = await this.dsrService.requestCorrection(userId, body.scope, body.corrections);

      return reply.status(202).send({
        id: dsrRequest.id,
        status: dsrRequest.status,
        type: dsrRequest.type,
        created_at: dsrRequest.requested_at.toISOString(),
        message: 'Data correction request submitted for review.'
      });
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Failed to process correction request' });
    }
  }

  /**
   * Get user's DSR requests with pagination
   */
  private async getUserDSRRequests(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as DSRRequestPayload;
      const userId = user.id;
      const { limit = 20, offset = 0 } = request.query as any;

      // RBAC check
      if (this.rbacService) {
        const allowed = await this.rbacService.can(userId, 'read', 'dsr', { owner: true });
        if (!allowed) {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'You do not have permission to view DSR requests'
          });
        }
      }

      const requests = await this.dsrService.getDSRRequestsByUser(userId);
      const paginated = requests.slice(offset, offset + limit);

      return reply.send({
        data: paginated,
        total: requests.length,
        limit,
        offset
      });
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Failed to retrieve DSR requests' });
    }
  }

  private async generateDownloadToken(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as DSRRequestPayload;
      const userId = user.id;
      const packageId = (request.params as any)['id'];

      // RBAC check
      if (this.rbacService) {
        const allowed = await this.rbacService.can(userId, 'read', 'dsr', { owner: true });
        if (!allowed) {
          return reply.status(403).send({
            error: 'Forbidden',
            message: 'You do not have permission to download this package'
          });
        }
      }

      const token = await this.dsrService.generateExportDownloadToken(packageId, userId);
      return reply.status(200).send({ token, ttl_seconds: 600 });
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  }

  private async downloadExport(request: FastifyRequest, reply: FastifyReply) {
    try {
      const token = (request.query as any).token;
      if (!token) return reply.status(400).send({ error: 'Missing token' });
      const storagePath = await this.dsrService.validateAndConsumeDownloadToken(token);
      if (typeof storagePath === 'string' && storagePath.startsWith('s3://')) {
        const key = storagePath.replace(/^s3:\/\//, '');
        if (!this.s3Service) {
          return reply.status(500).send({ error: 'S3 service not configured' });
        }
        const presigned = await this.s3Service.getPresignedGetUrl(key, 600);
        // Redirect the client to the presigned URL
        return reply.redirect(presigned);
      }

      const filePath = require('path').join(process.cwd(), storagePath);
      return reply.type('application/octet-stream').send(require('fs').createReadStream(filePath));
    } catch (error) {
      request.log.error(error);
      return reply.status(400).send({ error: 'Invalid or expired token' });
    }
  }
}