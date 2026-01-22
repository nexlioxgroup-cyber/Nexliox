// NexMart API Service
// Service for handling API calls for NexMart mini app
import 'dart:async';
import 'models.dart';

class NexMartApiService {
  // Get home page products
  Future<List<Product>> getHomePageProducts() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Product(
        id: "1",
        name: "Wireless Bluetooth Headphones",
        description:
            "High-quality wireless headphones with noise cancellation and 30-hour battery life.",
        price: 129.99,
        discountPrice: 99.99,
        imageUrl:
            "https://via.placeholder.com/300x300/4ECDC4/FFFFFF?text=Headphones",
        category: "Electronics",
        brand: "SoundMax",
        rating: 4.5,
        reviewCount: 1240,
        seller: "TechStore",
        isInStock: true,
        isPrimeEligible: true,
        deliveryInfo: "FREE delivery for Prime members",
        images: [
          "https://via.placeholder.com/300x300/4ECDC4/FFFFFF?text=Headphones",
          "https://via.placeholder.com/300x300/FF6B6B/FFFFFF?text=Headphones",
          "https://via.placeholder.com/300x300/45B7D1/FFFFFF?text=Headphones",
        ],
        reviews: [
          ProductReview(
            id: "r1",
            reviewerName: "Alex Johnson",
            rating: 5,
            title: "Excellent sound quality!",
            comment:
                "These headphones exceeded my expectations. The noise cancellation is fantastic and the battery life is as advertised.",
            date: "2023-10-15",
            helpfulCount: 42,
            isVerifiedPurchase: true,
          ),
          ProductReview(
            id: "r2",
            reviewerName: "Sarah Williams",
            rating: 4,
            title: "Good but could be better",
            comment:
                "Overall good headphones, but the ear cushions could be more comfortable for extended use.",
            date: "2023-10-05",
            helpfulCount: 18,
            isVerifiedPurchase: true,
          ),
        ],
        features: [
          "Active Noise Cancellation",
          "30-hour battery life",
          "Bluetooth 5.0",
          "Quick charge: 5 min = 2 hours",
        ],
        about:
            "Premium wireless headphones designed for the best audio experience.",
        categories: ["Electronics", "Audio", "Headphones"],
      ),
      Product(
        id: "2",
        name: "Smart Fitness Watch",
        description:
            "Track your fitness goals with this advanced smartwatch featuring heart rate monitoring and GPS.",
        price: 199.99,
        discountPrice: 149.99,
        imageUrl:
            "https://via.placeholder.com/300x300/FF6B6B/FFFFFF?text=Watch",
        category: "Electronics",
        brand: "FitTech",
        rating: 4.2,
        reviewCount: 890,
        seller: "GadgetHub",
        isInStock: true,
        isPrimeEligible: true,
        deliveryInfo: "FREE delivery for Prime members",
        images: [
          "https://via.placeholder.com/300x300/FF6B6B/FFFFFF?text=Watch",
          "https://via.placeholder.com/300x300/9B59B6/FFFFFF?text=Watch",
        ],
        reviews: [
          ProductReview(
            id: "r3",
            reviewerName: "Michael Chen",
            rating: 5,
            title: "Perfect for tracking workouts",
            comment:
                "The GPS is accurate and the heart rate monitor works great. Battery lasts a full week.",
            date: "2023-09-22",
            helpfulCount: 31,
            isVerifiedPurchase: true,
          ),
        ],
        features: [
          "Heart Rate Monitoring",
          "GPS Tracking",
          "Water Resistant",
          "7-day battery life",
          "Sleep Tracking",
        ],
        about: "Advanced fitness tracking with smart notifications.",
        categories: ["Electronics", "Wearables", "Fitness"],
      ),
      Product(
        id: "3",
        name: "Stainless Steel Water Bottle",
        description:
            "Keep your drinks hot or cold for hours with this durable, eco-friendly water bottle.",
        price: 24.99,
        discountPrice: 19.99,
        imageUrl:
            "https://via.placeholder.com/300x300/45B7D1/FFFFFF?text=Bottle",
        category: "Home & Kitchen",
        brand: "EcoLife",
        rating: 4.7,
        reviewCount: 3200,
        seller: "EcoStore",
        isInStock: true,
        isPrimeEligible: true,
        deliveryInfo: "FREE delivery for Prime members",
        images: [
          "https://via.placeholder.com/300x300/45B7D1/FFFFFF?text=Bottle",
          "https://via.placeholder.com/300x300/E74C3C/FFFFFF?text=Bottle",
        ],
        reviews: [
          ProductReview(
            id: "r4",
            reviewerName: "Emma Davis",
            rating: 5,
            title: "Best water bottle ever!",
            comment:
                "Keeps my water cold all day. Very durable and leak-proof. Highly recommend!",
            date: "2023-11-01",
            helpfulCount: 89,
            isVerifiedPurchase: true,
          ),
        ],
        features: [
          "Keeps drinks cold for 24 hours",
          "Keeps drinks hot for 12 hours",
          "BPA-free",
          "Eco-friendly",
        ],
        about: "Durable stainless steel water bottle for everyday use.",
        categories: ["Home & Kitchen", "Kitchen & Dining", "Water Bottles"],
      ),
    ];
  }

  // Get product details
  Future<Product> getProductDetails(String productId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    // For demo purposes, return a detailed product
    return Product(
      id: productId,
      name: "Demo Product - $productId",
      description:
          "This is a demonstration product with detailed information. The product has multiple features and benefits that make it ideal for your needs.",
      price: 49.99,
      discountPrice: 39.99,
      imageUrl:
          "https://via.placeholder.com/300x300/9B59B6/FFFFFF?text=Product",
      category: "Demo Category",
      brand: "Demo Brand",
      rating: 4.3,
      reviewCount: 150,
      seller: "Demo Seller",
      isInStock: true,
      isPrimeEligible: true,
      deliveryInfo: "FREE delivery for Prime members",
      images: [
        "https://via.placeholder.com/300x300/9B59B6/FFFFFF?text=Product",
        "https://via.placeholder.com/300x300/3498DB/FFFFFF?text=Product",
      ],
      reviews: [
        ProductReview(
          id: "r1",
          reviewerName: "Demo Reviewer",
          rating: 4,
          title: "Good product",
          comment: "This product works as expected. Good value for money.",
          date: "2023-10-10",
          helpfulCount: 5,
          isVerifiedPurchase: true,
        ),
      ],
      features: [
        "Feature 1",
        "Feature 2",
        "Feature 3",
      ],
      about: "This is a demo product for demonstration purposes.",
      categories: ["Demo", "Electronics"],
    );
  }

  // Get cart items
  Future<List<CartItem>> getCartItems() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      CartItem(
        productId: "1",
        name: "Wireless Bluetooth Headphones",
        price: 99.99,
        imageUrl:
            "https://via.placeholder.com/100x100/4ECDC4/FFFFFF?text=Headphones",
        quantity: 1,
        seller: "TechStore",
        isPrimeEligible: true,
      ),
      CartItem(
        productId: "2",
        name: "Smart Fitness Watch",
        price: 149.99,
        imageUrl:
            "https://via.placeholder.com/100x100/FF6B6B/FFFFFF?text=Watch",
        quantity: 1,
        seller: "GadgetHub",
        isPrimeEligible: true,
      ),
    ];
  }

  // Get orders
  Future<List<Order>> getOrders() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Order(
        id: "order1",
        orderDate: "2023-11-15",
        totalAmount: 199.98,
        status: "Delivered",
        deliveryAddress: "123 Main St, City, State 12345",
        paymentMethod: "Visa ending in 1234",
        items: [
          OrderItem(
            productId: "1",
            name: "Wireless Bluetooth Headphones",
            price: 99.99,
            quantity: 1,
            imageUrl:
                "https://via.placeholder.com/100x100/4ECDC4/FFFFFF?text=Headphones",
          ),
          OrderItem(
            productId: "2",
            name: "Smart Fitness Watch",
            price: 99.99,
            quantity: 1,
            imageUrl:
                "https://via.placeholder.com/100x100/FF6B6B/FFFFFF?text=Watch",
          ),
        ],
        trackingNumber: "TRK123456789",
        estimatedDelivery: "2023-11-18",
      ),
      Order(
        id: "order2",
        orderDate: "2023-11-20",
        totalAmount: 24.99,
        status: "Shipped",
        deliveryAddress: "123 Main St, City, State 12345",
        paymentMethod: "Visa ending in 1234",
        items: [
          OrderItem(
            productId: "3",
            name: "Stainless Steel Water Bottle",
            price: 24.99,
            quantity: 1,
            imageUrl:
                "https://via.placeholder.com/100x100/45B7D1/FFFFFF?text=Bottle",
          ),
        ],
        trackingNumber: "TRK987654321",
        estimatedDelivery: "2023-11-25",
      ),
    ];
  }

  // Get categories
  Future<List<Category>> getCategories() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Category(
        id: "cat1",
        name: "Electronics",
        imageUrl:
            "https://via.placeholder.com/150x150/3498DB/FFFFFF?text=Electronics",
        productCount: 12500,
        isFeatured: true,
      ),
      Category(
        id: "cat2",
        name: "Home & Kitchen",
        imageUrl: "https://via.placeholder.com/150x150/E74C3C/FFFFFF?text=Home",
        productCount: 8900,
        isFeatured: true,
      ),
      Category(
        id: "cat3",
        name: "Books",
        imageUrl:
            "https://via.placeholder.com/150x150/9B59B6/FFFFFF?text=Books",
        productCount: 15600,
        isFeatured: false,
      ),
      Category(
        id: "cat4",
        name: "Clothing",
        imageUrl:
            "https://via.placeholder.com/150x150/F39C12/FFFFFF?text=Clothing",
        productCount: 7200,
        isFeatured: true,
      ),
    ];
  }

  // Search products
  Future<List<Product>> searchProducts(String query) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Product(
        id: "search1",
        name: "Search Result for: $query",
        description:
            "This is a sample product based on your search for: $query",
        price: 29.99,
        discountPrice: 24.99,
        imageUrl:
            "https://via.placeholder.com/300x300/2ECC71/FFFFFF?text=Search",
        category: "Search Results",
        brand: "Demo Brand",
        rating: 4.0,
        reviewCount: 10,
        seller: "Demo Seller",
        isInStock: true,
        isPrimeEligible: true,
        deliveryInfo: "FREE delivery for Prime members",
        images: [
          "https://via.placeholder.com/300x300/2ECC71/FFFFFF?text=Search",
        ],
        reviews: [],
        features: ["Feature 1", "Feature 2"],
        about: "This is a demo product for your search: $query",
        categories: ["Search Results"],
      ),
    ];
  }

  // Add to cart
  Future<bool> addToCart(String productId, int quantity) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Update cart item quantity
  Future<bool> updateCartItemQuantity(String productId, int quantity) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Remove from cart
  Future<bool> removeFromCart(String productId) async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return true; // Simulate successful operation
  }

  // Place order
  Future<String> placeOrder() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay
    return "ORDER123456789"; // Return order ID
  }

  // Get recommendations
  Future<List<Product>> getRecommendations() async {
    await Future.delayed(const Duration(seconds: 1)); // Simulate network delay

    return [
      Product(
        id: "rec1",
        name: "Recommended Product 1",
        description:
            "This product might interest you based on your browsing history",
        price: 39.99,
        discountPrice: 29.99,
        imageUrl: "https://via.placeholder.com/300x300/1ABC9C/FFFFFF?text=Rec1",
        category: "Recommendations",
        brand: "Recommendation Brand",
        rating: 4.5,
        reviewCount: 50,
        seller: "Recommendation Seller",
        isInStock: true,
        isPrimeEligible: true,
        deliveryInfo: "FREE delivery for Prime members",
        images: [
          "https://via.placeholder.com/300x300/1ABC9C/FFFFFF?text=Rec1",
        ],
        reviews: [],
        features: ["Recommended for you"],
        about: "Recommended product based on your preferences",
        categories: ["Recommendations"],
      ),
    ];
  }
}
