import { FastifyRequest, FastifyReply } from 'fastify';
import { SellerService } from '../../application/services/SellerService';

/**
 * REST controller for seller-related endpoints
 */
export class SellerController {
  constructor(private readonly sellerService: SellerService) {}

  /**
   * Create a new seller profile
   * POST /sellers
   */
  async createSellerProfile(request: FastifyRequest, reply: FastifyReply) {
    try {
      const sellerData = request.body as any;
      const sellerProfile = await this.sellerService.createSellerProfile(sellerData);
      return reply.status(201).send(sellerProfile);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get a seller profile by ID
   * GET /sellers/:id
   */
  async getSellerProfile(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const sellerProfile = await this.sellerService.getSellerProfile(id);
      
      if (!sellerProfile) {
        return reply.status(404).send({ error: 'Seller profile not found' });
      }
      
      return reply.send(sellerProfile);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Update a seller profile
   * PATCH /sellers/:id
   */
  async updateSellerProfile(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const updateData = request.body as any;
      const sellerProfile = await this.sellerService.updateSellerProfile(id, updateData);
      return reply.send(sellerProfile);
    } catch (error: any) {
      if (error.message === 'Seller profile not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Update seller KYC level
   * POST /sellers/:id/kyc
   */
  async updateSellerKycLevel(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { kycLevel } = request.body as any;
      const sellerProfile = await this.sellerService.updateSellerKycLevel(id, kycLevel);
      return reply.send(sellerProfile);
    } catch (error: any) {
      if (error.message === 'Seller profile not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Update seller status
   * POST /sellers/:id/status
   */
  async updateSellerStatus(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { status } = request.body as any;
      const sellerProfile = await this.sellerService.updateSellerStatus(id, status);
      return reply.send(sellerProfile);
    } catch (error: any) {
      if (error.message === 'Seller profile not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Update seller rating
   * POST /sellers/:id/rating
   */
  async updateSellerRating(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { rating } = request.body as any;
      const sellerProfile = await this.sellerService.updateSellerRating(id, rating);
      return reply.send(sellerProfile);
    } catch (error: any) {
      if (error.message === 'Seller profile not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get seller's total sales amount
   * GET /sellers/:id/sales
   */
  async getSellerTotalSales(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const totalSales = await this.sellerService.getSellerTotalSales(id);
      return reply.send({ totalSales });
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get seller's total payout amount
   * GET /sellers/:id/payouts
   */
  async getSellerTotalPayouts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const totalPayouts = await this.sellerService.getSellerTotalPayouts(id);
      return reply.send({ totalPayouts });
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get seller's active products count
   * GET /sellers/:id/products/count
   */
  async getSellerActiveProductsCount(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const activeProductsCount = await this.sellerService.getSellerActiveProductsCount(id);
      return reply.send({ activeProductsCount });
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }
}