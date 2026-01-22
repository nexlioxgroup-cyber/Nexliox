// NexMart API Service for Web App
// Service for handling API calls for NexMart mini app

// Define TypeScript interfaces
export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
  prime: boolean;
  description?: string;
  category?: string;
  brand?: string;
  inStock?: boolean;
  deliveryInfo?: string;
}

export interface Deal {
  id: string;
  title: string;
  discount: string;
  image?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  seller: string;
  isPrimeEligible: boolean;
}

export interface Order {
  id: string;
  orderDate: string;
  totalAmount: number;
  status: string;
  deliveryAddress: string;
  paymentMethod: string;
  items: OrderItem[];
  trackingNumber?: string;
  estimatedDelivery?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

// Mock API service for NexMart
class NexMartApiService {
  // Get home page products
  async getHomePageProducts(): Promise<Product[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockProducts: Product[] = [
      {
        id: '1',
        name: 'Wireless Bluetooth Headphones',
        price: 89.99,
        originalPrice: 129.99,
        rating: 4.5,
        reviews: 1245,
        image: 'https://via.placeholder.com/200x200/3b82f6/ffffff?text=Headphones',
        badge: 'Best Seller',
        prime: true,
        description: 'High-quality wireless headphones with noise cancellation and 30-hour battery life.',
        category: 'Electronics',
        brand: 'SoundMax',
        inStock: true,
        deliveryInfo: 'FREE delivery for Prime members',
      },
      {
        id: '2',
        name: 'Smart Watch with Fitness Tracker',
        price: 199.99,
        originalPrice: 249.99,
        rating: 4.3,
        reviews: 876,
        image: 'https://via.placeholder.com/200x200/ef4444/ffffff?text=Smart+Watch',
        badge: 'Limited Deal',
        prime: true,
        description: 'Track your fitness goals with this advanced smartwatch featuring heart rate monitoring and GPS.',
        category: 'Electronics',
        brand: 'FitTech',
        inStock: true,
        deliveryInfo: 'FREE delivery for Prime members',
      },
      {
        id: '3',
        name: 'Laptop Stand Adjustable Height',
        price: 34.99,
        originalPrice: 49.99,
        rating: 4.7,
        reviews: 324,
        image: 'https://via.placeholder.com/200x200/10b981/ffffff?text=Laptop+Stand',
        badge: 'Choice',
        prime: false,
        description: 'Ergonomic laptop stand with adjustable height for better posture and cooling.',
        category: 'Computers',
        brand: 'ErgoStand',
        inStock: true,
        deliveryInfo: 'Delivery in 3-5 days',
      },
      {
        id: '4',
        name: 'Mechanical Gaming Keyboard',
        price: 79.99,
        originalPrice: 99.99,
        rating: 4.6,
        reviews: 567,
        image: 'https://via.placeholder.com/200x200/8b5cf6/ffffff?text=Keyboard',
        badge: 'Deal',
        prime: true,
        description: 'RGB mechanical keyboard with tactile switches for gaming and typing.',
        category: 'Computers',
        brand: 'GameKeys',
        inStock: true,
        deliveryInfo: 'FREE delivery for Prime members',
      },
      {
        id: '5',
        name: 'Noise Cancelling Earbuds',
        price: 129.99,
        originalPrice: 179.99,
        rating: 4.4,
        reviews: 987,
        image: 'https://via.placeholder.com/200x200/f97316/ffffff?text=Earbuds',
        badge: 'Best Seller',
        prime: true,
        description: 'True wireless earbuds with active noise cancellation and 24-hour battery life.',
        category: 'Electronics',
        brand: 'AudioPro',
        inStock: true,
        deliveryInfo: 'FREE delivery for Prime members',
      },
      {
        id: '6',
        name: 'Portable External SSD 1TB',
        price: 109.99,
        originalPrice: 149.99,
        rating: 4.8,
        reviews: 1432,
        image: 'https://via.placeholder.com/200x200/06b6d4/ffffff?text=SSD',
        badge: 'Top Deal',
        prime: true,
        description: 'High-speed portable SSD with USB 3.2 interface for fast data transfer.',
        category: 'Computers',
        brand: 'FastDrive',
        inStock: true,
        deliveryInfo: 'FREE delivery for Prime members',
      },
    ];
    
    return mockProducts;
  }

  // Get deals
  async getDeals(): Promise<Deal[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const mockDeals: Deal[] = [
      { id: 'd1', title: 'Deals Under $25', discount: 'Up to 50% off' },
      { id: 'd2', title: 'Electronics Sale', discount: 'Up to 70% off' },
      { id: 'd3', title: 'Home & Kitchen', discount: 'Up to 40% off' },
      { id: 'd4', title: 'Fashion Deals', discount: 'Up to 60% off' },
    ];
    
    return mockDeals;
  }

  // Get cart items
  async getCartItems(): Promise<CartItem[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return [
      {
        id: 'cart1',
        productId: '1',
        name: 'Wireless Bluetooth Headphones',
        price: 89.99,
        image: 'https://via.placeholder.com/100x100/3b82f6/ffffff?text=Headphones',
        quantity: 1,
        seller: 'TechStore',
        isPrimeEligible: true,
      },
      {
        id: 'cart2',
        productId: '2',
        name: 'Smart Watch with Fitness Tracker',
        price: 199.99,
        image: 'https://via.placeholder.com/100x100/ef4444/ffffff?text=Smart+Watch',
        quantity: 1,
        seller: 'GadgetHub',
        isPrimeEligible: true,
      },
    ];
  }

  // Get orders
  async getOrders(): Promise<Order[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return [
      {
        id: 'order1',
        orderDate: '2023-11-15',
        totalAmount: 199.98,
        status: 'Delivered',
        deliveryAddress: '123 Main St, City, State 12345',
        paymentMethod: 'Visa ending in 1234',
        items: [
          {
            productId: '1',
            name: 'Wireless Bluetooth Headphones',
            price: 89.99,
            quantity: 1,
            imageUrl: 'https://via.placeholder.com/100x100/3b82f6/ffffff?text=Headphones',
          },
          {
            productId: '2',
            name: 'Smart Watch with Fitness Tracker',
            price: 109.99,
            quantity: 1,
            imageUrl: 'https://via.placeholder.com/100x100/ef4444/ffffff?text=Smart+Watch',
          },
        ],
        trackingNumber: 'TRK123456789',
        estimatedDelivery: '2023-11-18',
      },
      {
        id: 'order2',
        orderDate: '2023-11-20',
        totalAmount: 34.99,
        status: 'Shipped',
        deliveryAddress: '123 Main St, City, State 12345',
        paymentMethod: 'Visa ending in 1234',
        items: [
          {
            productId: '3',
            name: 'Laptop Stand Adjustable Height',
            price: 34.99,
            quantity: 1,
            imageUrl: 'https://via.placeholder.com/100x100/10b981/ffffff?text=Laptop+Stand',
          },
        ],
        trackingNumber: 'TRK987654321',
        estimatedDelivery: '2023-11-25',
      },
    ];
  }

  // Add to cart
  async addToCart(productId: string, quantity: number = 1): Promise<{ success: boolean }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return { success: true };
  }

  // Update cart item quantity
  async updateCartItemQuantity(productId: string, quantity: number): Promise<{ success: boolean }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return { success: true };
  }

  // Remove from cart
  async removeFromCart(productId: string): Promise<{ success: boolean }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return { success: true };
  }

  // Place order
  async placeOrder(): Promise<{ success: boolean; orderId: string }> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return { success: true, orderId: 'ORDER123456789' };
  }

  // Get product details
  async getProductDetails(productId: string): Promise<Product> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // For demo purposes, return a detailed product
    return {
      id: productId,
      name: 'Demo Product - ' + productId,
      price: 49.99,
      originalPrice: 79.99,
      rating: 4.3,
      reviews: 150,
      image: 'https://via.placeholder.com/300x300/9b5cf6/ffffff?text=Product',
      prime: true,
      description: 'This is a demonstration product with detailed information. The product has multiple features and benefits that make it ideal for your needs.',
      category: 'Demo Category',
      brand: 'Demo Brand',
      inStock: true,
      deliveryInfo: 'FREE delivery for Prime members',
    };
  }

  // Search products
  async searchProducts(query: string): Promise<Product[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return [
      {
        id: 'search1',
        name: `Search Result for: ${query}`,
        price: 29.99,
        originalPrice: 39.99,
        rating: 4.0,
        reviews: 10,
        image: 'https://via.placeholder.com/200x200/2ecc71/ffffff?text=Search',
        prime: true,
        description: `This is a sample product based on your search for: ${query}`,
        category: 'Search Results',
        brand: 'Demo Brand',
        inStock: true,
        deliveryInfo: 'Delivery in 3-5 days',
      },
    ];
  }
}

export default new NexMartApiService();