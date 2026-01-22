import { FastifyRequest, FastifyReply } from 'fastify';
import { CommunityFeatureService } from '../../application/services/CommunityFeatureService';

/**
 * REST controller for community feature-related endpoints
 */
export class CommunityFeatureController {
  constructor(private readonly communityFeatureService: CommunityFeatureService) {}

  /**
   * Submit a community feature
   * POST /community-features/submit
   */
  async submitFeature(request: FastifyRequest, reply: FastifyReply) {
    try {
      const featureData = request.body as any;
      const product = await this.communityFeatureService.submitFeature(featureData);
      return reply.status(201).send(product);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Vote for a community feature
   * POST /community-features/:id/vote
   */
  async voteForFeature(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { userId } = request.body as any;
      const product = await this.communityFeatureService.voteForFeature(id, userId);
      return reply.send(product);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get all votes for a feature
   * GET /community-features/:id/votes
   */
  async getVotesForFeature(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const votes = await this.communityFeatureService.getVotesForFeature(id);
      return reply.send(votes);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get top community features
   * GET /community-features/top
   */
  async getTopCommunityFeatures(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { limit } = request.query as any;
      const limitNum = limit ? parseInt(limit) : 10;
      const features = await this.communityFeatureService.getTopCommunityFeatures(limitNum);
      return reply.send(features);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get all community features
   * GET /community-features
   */
  async getAllCommunityFeatures(request: FastifyRequest, reply: FastifyReply) {
    try {
      const features = await this.communityFeatureService.getAllCommunityFeatures();
      return reply.send(features);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get community features by category
   * GET /community-features/category/:categoryId
   */
  async getCommunityFeaturesByCategory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { categoryId } = request.params as any;
      const features = await this.communityFeatureService.getCommunityFeaturesByCategory(categoryId);
      return reply.send(features);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Promote a community feature to a full product
   * POST /community-features/:id/promote
   */
  async promoteFeature(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const promotionData = request.body as any;
      const product = await this.communityFeatureService.promoteFeature(id, promotionData);
      return reply.send(product);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get vote count for a feature
   * GET /community-features/:id/vote-count
   */
  async getVoteCount(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const count = await this.communityFeatureService.getVoteCount(id);
      return reply.send({ count });
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get user's voting history
   * GET /community-features/user/:userId/voting-history
   */
  async getUserVotingHistory(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const votes = await this.communityFeatureService.getUserVotingHistory(userId);
      return reply.send(votes);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }
}