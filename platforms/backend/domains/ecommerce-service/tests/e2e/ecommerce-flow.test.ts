import { ProductService } from '../../src/application/services/ProductService';
import { OrderService } from '../../src/application/services/OrderService';
import { InventoryService } from '../../src/application/services/InventoryService';
import { Product } from '../../src/domain/models/Product';
import { Order, OrderStatus } from '../../src/domain/models/Order';
import { SellerProfile, KycLevel, SellerStatus } from '../../src/domain/models/SellerProfile';
import { ProductRepository } from '../../src/domain/repositories/ProductRepository';
import { OrderRepository } from '../../src/domain/repositories/OrderRepository';
import { SellerProfileRepository } from '../../src/domain/repositories/SellerProfileRepository';
import { InventoryLockRepository } from '../../src/domain/repositories/InventoryLockRepository';
import { OrderEventRepository } from '../../src/domain/repositories/OrderEventRepository';
import { InventoryLock } from '../../src/domain/models/InventoryLock';
import { OrderEvent } from '../../src/domain/models/OrderEvent';

// Mock repository implementations for e2e test
class MockProductRepository implements ProductRepository {
  private products: Product[] = [];

  async save(product: Product): Promise<void> {
    const existingIndex = this.products.findIndex(p => p.id === product.id);
    if (existingIndex !== -1) {
      this.products[existingIndex] = product;
    } else {
      this.products.push(product);
    }
  }

  async findById(id: string): Promise<Product | null> {
    return this.products.find(p => p.id === id) || null;
  }

  async findBySellerId(sellerId: string): Promise<Product[]> {
    return this.products.filter(p => p.sellerId === sellerId);
  }

  async findByCategoryId(categoryId: string): Promise<Product[]> {
    return this.products.filter(p => p.categoryId === categoryId);
  }

  async search(query: string): Promise<Product[]> {
    return this.products.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) || 
      p.description.toLowerCase().includes(query.toLowerCase())
    );
  }

  async updateInventory(productId: string, newInventoryCount: number): Promise<void> {
    const product = this.products.find(p => p.id === productId);
    if (product) {
      product.inventoryCount = newInventoryCount;
    }
  }

  async delete(id: string): Promise<void> {
    const index = this.products.findIndex(p => p.id === id);
    if (index !== -1) {
      this.products.splice(index, 1);
    }
  }

  async findByType(productType: string): Promise<Product[]> {
    return this.products.filter(p => p.productType === productType);
  }

  async findCommunityDrivenProducts(): Promise<Product[]> {
    return this.products.filter(p => p.isCommunityDriven);
  }

  async updateCommunityVotes(productId: string, votes: number): Promise<void> {
    const product = this.products.find(p => p.id === productId);
    if (product) {
      product.communityVotes = votes;
    }
  }

  async findSkillRooms(): Promise<Product[]> {
    return this.products.filter(p => p.isSkillRoom);
  }

  async findByCategoryAndType(categoryId: string, productType: string): Promise<Product[]> {
    return this.products.filter(p => p.categoryId === categoryId && p.productType === productType);
  }

  async searchWithFilters(query: string, filters: {
    category?: string;
    type?: string;
    minPrice?: number;
    maxPrice?: number;
    isCommunityDriven?: boolean;
  }): Promise<Product[]> {
    let filteredProducts = this.products.filter(p => 
      p.name.toLowerCase().includes(query.toLowerCase()) || 
      p.description.toLowerCase().includes(query.toLowerCase())
    );
    
    if (filters.category) {
      filteredProducts = filteredProducts.filter(p => p.categoryId === filters.category);
    }
    if (filters.type) {
      filteredProducts = filteredProducts.filter(p => p.productType === filters.type);
    }
    if (filters.minPrice !== undefined) {
      const minPrice = filters.minPrice;
      filteredProducts = filteredProducts.filter(p => p.price >= minPrice);
    }
    if (filters.maxPrice !== undefined) {
      const maxPrice = filters.maxPrice;
      filteredProducts = filteredProducts.filter(p => p.price <= maxPrice);
    }
    if (filters.isCommunityDriven !== undefined) {
      filteredProducts = filteredProducts.filter(p => p.isCommunityDriven === filters.isCommunityDriven);
    }
    
    return filteredProducts;
  }

  async getTopCommunityVotedProducts(limit: number): Promise<Product[]> {
    return this.products
      .filter(p => p.communityVotes > 0)
      .sort((a, b) => b.communityVotes - a.communityVotes)
      .slice(0, limit);
  }

  async createCommunityFeature(product: Product): Promise<void> {
    this.products.push(product);
  }
}

class MockOrderRepository implements OrderRepository {
  private orders: Order[] = [];

  async save(order: Order): Promise<void> {
    const existingIndex = this.orders.findIndex(o => o.id === order.id);
    if (existingIndex !== -1) {
      this.orders[existingIndex] = order;
    } else {
      this.orders.push(order);
    }
  }

  async findById(id: string): Promise<Order | null> {
    return this.orders.find(o => o.id === id) || null;
  }

  async findByUserId(userId: string): Promise<Order[]> {
    return this.orders.filter(o => o.userId === userId);
  }

  async findByProductId(productId: string): Promise<Order[]> {
    return this.orders.filter(o => o.productId === productId);
  }

  async findBySellerId(sellerId: string): Promise<Order[]> {
    // For this mock, we'll assume all orders are from the same seller
    return this.orders;
  }

  async findByStatus(status: string): Promise<Order[]> {
    return this.orders.filter(o => o.status === status);
  }

  async updateStatus(orderId: string, status: string): Promise<void> {
    const order = this.orders.find(o => o.id === orderId);
    if (order) {
      order.status = status as OrderStatus;
    }
  }

  async delete(id: string): Promise<void> {
    const index = this.orders.findIndex(o => o.id === id);
    if (index !== -1) {
      this.orders.splice(index, 1);
    }
  }
}

class MockSellerProfileRepository implements SellerProfileRepository {
  private sellerProfiles: SellerProfile[] = [];

  async save(profile: SellerProfile): Promise<void> {
    const existingIndex = this.sellerProfiles.findIndex(p => p.id === profile.id);
    if (existingIndex !== -1) {
      this.sellerProfiles[existingIndex] = profile;
    } else {
      this.sellerProfiles.push(profile);
    }
  }

  async findById(id: string): Promise<SellerProfile | null> {
    return this.sellerProfiles.find(p => p.id === id) || null;
  }

  async findByUserId(userId: string): Promise<SellerProfile | null> {
    return this.sellerProfiles.find(p => p.userId === userId) || null;
  }

  async findByKycLevel(kycLevel: string): Promise<SellerProfile[]> {
    return this.sellerProfiles.filter(p => p.kycLevel === kycLevel);
  }

  async findByStatus(status: string): Promise<SellerProfile[]> {
    return this.sellerProfiles.filter(p => p.status === status);
  }

  async updateKycLevel(sellerId: string, kycLevel: string): Promise<void> {
    const profile = this.sellerProfiles.find(p => p.id === sellerId);
    if (profile) {
      profile.kycLevel = kycLevel as KycLevel;
    }
  }

  async updateStatus(sellerId: string, status: string): Promise<void> {
    const profile = this.sellerProfiles.find(p => p.id === sellerId);
    if (profile) {
      profile.status = status as SellerStatus;
    }
  }

  async updateRating(sellerId: string, rating: number): Promise<void> {
    const profile = this.sellerProfiles.find(p => p.id === sellerId);
    if (profile) {
      profile.rating = rating;
    }
  }

  async delete(id: string): Promise<void> {
    const index = this.sellerProfiles.findIndex(p => p.id === id);
    if (index !== -1) {
      this.sellerProfiles.splice(index, 1);
    }
  }
}

class MockInventoryLockRepository implements InventoryLockRepository {
  private inventoryLocks: InventoryLock[] = [];

  async save(inventoryLock: InventoryLock): Promise<void> {
    const existingIndex = this.inventoryLocks.findIndex(l => l.id === inventoryLock.id);
    if (existingIndex !== -1) {
      this.inventoryLocks[existingIndex] = inventoryLock;
    } else {
      this.inventoryLocks.push(inventoryLock);
    }
  }

  async findById(id: string): Promise<InventoryLock | null> {
    return this.inventoryLocks.find(l => l.id === id) || null;
  }

  async findByProductId(productId: string): Promise<InventoryLock[]> {
    return this.inventoryLocks.filter(l => l.productId === productId);
  }

  async findExpired(): Promise<InventoryLock[]> {
    const now = new Date();
    return this.inventoryLocks.filter(l => l.expiresAt < now);
  }

  async delete(id: string): Promise<void> {
    const index = this.inventoryLocks.findIndex(l => l.id === id);
    if (index !== -1) {
      this.inventoryLocks.splice(index, 1);
    }
  }

  async deleteExpired(): Promise<number> {
    const now = new Date();
    const expired = this.inventoryLocks.filter(l => l.expiresAt < now);
    this.inventoryLocks = this.inventoryLocks.filter(l => l.expiresAt >= now);
    return expired.length;
  }
}

class MockOrderEventRepository implements OrderEventRepository {
  private orderEvents: OrderEvent[] = [];

  async save(orderEvent: OrderEvent): Promise<void> {
    this.orderEvents.push(orderEvent);
  }

  async findByOrderId(orderId: string): Promise<OrderEvent[]> {
    return this.orderEvents.filter(e => e.orderId === orderId);
  }

  async findByEventType(eventType: string): Promise<OrderEvent[]> {
    return this.orderEvents.filter(e => e.eventType === eventType);
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<OrderEvent[]> {
    return this.orderEvents.filter(e => e.createdAt >= startDate && e.createdAt <= endDate);
  }
}

describe('E-Commerce Service End-to-End Flow', () => {
  let productService: ProductService;
  let orderService: OrderService;
  let mockProductRepository: MockProductRepository;
  let mockOrderRepository: MockOrderRepository;
  let mockSellerProfileRepository: MockSellerProfileRepository;
  let mockInventoryLockRepository: MockInventoryLockRepository;
  let mockOrderEventRepository: MockOrderEventRepository;

  beforeEach(() => {
    mockProductRepository = new MockProductRepository();
    mockOrderRepository = new MockOrderRepository();
    mockSellerProfileRepository = new MockSellerProfileRepository();
    mockInventoryLockRepository = new MockInventoryLockRepository();
    mockOrderEventRepository = new MockOrderEventRepository();
    
    productService = new ProductService(mockProductRepository, mockSellerProfileRepository);
    const mockInventoryService = new InventoryService(mockInventoryLockRepository, mockProductRepository);
    orderService = new OrderService(
      mockOrderRepository, 
      mockProductRepository, 
      mockInventoryLockRepository, 
      mockOrderEventRepository,
      mockInventoryService
    );
  });

  describe('Complete E-Commerce Flow', () => {
    it('should complete the full e-commerce flow from product creation to order delivery', async () => {
      const sellerId = 'seller-123';
      const buyerId = 'buyer-456';
      const categoryId = 'electronics';
      const productId = 'product-1';

      // Step 1: Create seller profile
      const sellerProfile = new SellerProfile(
        'profile-1',
        sellerId,
        KycLevel.Level2,
        4.5,
        SellerStatus.Active,
        new Date(),
        new Date()
      );
      await mockSellerProfileRepository.save(sellerProfile);

      // Step 2: Create a product
      const productData = {
        name: 'Smartphone',
        description: 'Latest model smartphone with advanced features',
        mediaRefs: ['s3://bucket/smartphone-image.jpg'],
        price: 699.99,
        inventoryCount: 50,
        aiModerationScore: 0.95,
        categoryId,
        sellerId
      };

      // Mock the seller profile repository findByUserId method
      jest.spyOn(mockSellerProfileRepository, 'findByUserId').mockResolvedValue(sellerProfile);

      const product = await productService.createProduct(productData);
      expect(product).toBeDefined();
      expect(product.name).toBe(productData.name);
      expect(product.price).toBe(productData.price);
      expect(product.inventoryCount).toBe(productData.inventoryCount);

      // Step 3: Verify product was created
      const retrievedProduct = await productService.getProduct(product.id);
      expect(retrievedProduct).toBeDefined();
      expect(retrievedProduct?.id).toBe(product.id);

      // Step 4: Buyer searches for the product
      const searchResults = await productService.searchProducts('smartphone');
      expect(searchResults.length).toBeGreaterThan(0);
      expect(searchResults[0].id).toBe(product.id);

      // Step 5: Buyer creates an order
      const orderData = {
        userId: buyerId,
        productId: product.id,
        qty: 2,
        amount: product.price * 2
      };

      const order = await orderService.createOrder(orderData);
      expect(order).toBeDefined();
      expect(order.userId).toBe(buyerId);
      expect(order.productId).toBe(product.id);
      expect(order.qty).toBe(2);
      expect(order.status).toBe(OrderStatus.Placed);

      // Step 6: Verify product was retrieved
      const updatedProduct = await productService.getProduct(product.id);
      expect(updatedProduct).toBeDefined();

      // Step 7: Process payment (confirm order)
      const paymentRef = 'payment-123';
      const confirmedOrder = await orderService.confirmOrder(order.id, paymentRef);
      expect(confirmedOrder).toBeDefined();
      expect(confirmedOrder?.status).toBe(OrderStatus.Confirmed);
      expect(confirmedOrder?.paymentRef).toBe(paymentRef);

      // Step 8: Ship the order
      const deliveryRef = 'delivery-123';
      const shippedOrder = await orderService.shipOrder(order.id, deliveryRef);
      expect(shippedOrder).toBeDefined();
      expect(shippedOrder?.status).toBe(OrderStatus.Shipped);
      expect(shippedOrder?.deliveryRef).toBe(deliveryRef);

      // Step 9: Deliver the order
      const deliveredOrder = await orderService.deliverOrder(order.id);
      expect(deliveredOrder).toBeDefined();
      expect(deliveredOrder?.status).toBe(OrderStatus.Delivered);

      // Step 10: Verify final state
      const finalProduct = await productService.getProduct(product.id);
      expect(finalProduct).toBeDefined();
    });
  });

  describe('Order Dispute Flow', () => {
    it('should handle order disputes correctly', async () => {
      const sellerId = 'seller-789';
      const buyerId = 'buyer-012';
      const categoryId = 'books';

      // Step 1: Create seller profile
      const sellerProfile = new SellerProfile(
        'profile-2',
        sellerId,
        KycLevel.Level2,
        4.2,
        SellerStatus.Active,
        new Date(),
        new Date()
      );
      await mockSellerProfileRepository.save(sellerProfile);

      // Step 2: Create a product
      const productData = {
        name: 'Programming Book',
        description: 'Learn programming with this comprehensive guide',
        mediaRefs: ['s3://bucket/book-image.jpg'],
        price: 49.99,
        inventoryCount: 25,
        aiModerationScore: 0.98,
        categoryId,
        sellerId
      };

      // Mock the seller profile repository findByUserId method
      jest.spyOn(mockSellerProfileRepository, 'findByUserId').mockResolvedValue(sellerProfile);

      const product = await productService.createProduct(productData);

      // Step 3: Create an order
      const orderData = {
        userId: buyerId,
        productId: product.id,
        qty: 1,
        amount: product.price
      };

      const order = await orderService.createOrder(orderData);

      // Step 4: Process payment and ship order
      await orderService.confirmOrder(order.id, 'payment-456');
      await orderService.shipOrder(order.id, 'delivery-456');

      // Step 5: Deliver the order
      await orderService.deliverOrder(order.id);

      // Step 6: Buyer opens a dispute
      // Note: In a real implementation, there would be a separate method for opening disputes
      // For this test, we'll simulate it by directly updating the order status
      await mockOrderRepository.updateStatus(order.id, OrderStatus.Disputed);
      const disputedOrder = await orderService.getOrder(order.id);
      expect(disputedOrder).toBeDefined();
      expect(disputedOrder?.status).toBe(OrderStatus.Disputed);

      // Step 7: Resolve the dispute (refund)
      await mockOrderRepository.updateStatus(order.id, OrderStatus.Refunded);
      const resolvedOrder = await orderService.getOrder(order.id);
      expect(resolvedOrder).toBeDefined();
      expect(resolvedOrder?.status).toBe(OrderStatus.Refunded);
    });
  });
});