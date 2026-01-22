import { FastifyRequest, FastifyReply } from 'fastify';
import { ProductService } from '../../application/services/ProductService';
import { ProductType } from '../../domain/models/Product';

/**
 * REST controller for product-related endpoints
 */
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  /**
   * Create a new product
   * POST /catalog/products
   */
  async createProduct(request: FastifyRequest, reply: FastifyReply) {
    try {
      const productData = request.body as any;
      const product = await this.productService.createProduct(productData);
      return reply.status(201).send(product);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get a product by ID
   * GET /catalog/products/:id
   */
  async getProduct(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const product = await this.productService.getProduct(id);
      
      if (!product) {
        return reply.status(404).send({ error: 'Product not found' });
      }
      
      return reply.send(product);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Update a product
   * PATCH /catalog/products/:id
   */
  async updateProduct(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const updateData = request.body as any;
      const product = await this.productService.updateProduct(id, updateData);
      return reply.send(product);
    } catch (error: any) {
      if (error.message === 'Product not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Delete a product
   * DELETE /catalog/products/:id
   */
  async deleteProduct(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      await this.productService.deleteProduct(id);
      return reply.status(204).send();
    } catch (error: any) {
      if (error.message === 'Product not found') {
        return reply.status(404).send({ error: error.message });
      }
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Search products
   * GET /catalog/search
   */
  async searchProducts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { q } = request.query as any;
      const products = await this.productService.searchProducts(q);
      return reply.send(products);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Create a skill room
   * POST /catalog/skill-rooms
   */
  async createSkillRoom(request: FastifyRequest, reply: FastifyReply) {
    try {
      const skillRoomData = request.body as any;
      const product = await this.productService.createSkillRoom(skillRoomData);
      return reply.status(201).send(product);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Create a community feature
   * POST /catalog/community-features
   */
  async createCommunityFeature(request: FastifyRequest, reply: FastifyReply) {
    try {
      const featureData = request.body as any;
      const product = await this.productService.createCommunityFeature(featureData);
      return reply.status(201).send(product);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Add a community vote to a product
   * POST /catalog/products/:id/vote
   */
  async addCommunityVote(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { userId } = request.body as any;
      const product = await this.productService.addCommunityVote(id, userId);
      return reply.send(product);
    } catch (error: any) {
      return reply.status(400).send({ error: error.message });
    }
  }

  /**
   * Get community-driven products
   * GET /catalog/community-features
   */
  async getCommunityDrivenProducts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const products = await this.productService.getCommunityDrivenProducts();
      return reply.send(products);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get top community-voted products
   * GET /catalog/community-features/top
   */
  async getTopCommunityVotedProducts(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { limit } = request.query as any;
      const limitNum = limit ? parseInt(limit) : 10;
      const products = await this.productService.getTopCommunityVotedProducts(limitNum);
      return reply.send(products);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get skill rooms
   * GET /catalog/skill-rooms
   */
  async getSkillRooms(request: FastifyRequest, reply: FastifyReply) {
    try {
      const products = await this.productService.getSkillRooms();
      return reply.send(products);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Search products with filters
   * GET /catalog/search-with-filters
   */
  async searchProductsWithFilters(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { q, category, type, minPrice, maxPrice, isCommunityDriven } = request.query as any;
      const filters = {
        category: category || undefined,
        type: type || undefined,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        isCommunityDriven: isCommunityDriven ? isCommunityDriven === 'true' : undefined
      };
      const products = await this.productService.searchProductsWithFilters(q || '', filters);
      return reply.send(products);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get products by type
   * GET /catalog/products/type/:type
   */
  async getProductsByType(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { type } = request.params as any;
      const products = await this.productService.getProductsByType(type);
      return reply.send(products);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }

  /**
   * Get products by category and type
   * GET /catalog/products/category/:categoryId/type/:type
   */
  async getProductsByCategoryAndType(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { categoryId, type } = request.params as any;
      const products = await this.productService.getProductsByCategoryAndType(categoryId, type);
      return reply.send(products);
    } catch (error: any) {
      return reply.status(500).send({ error: error.message });
    }
  }
}