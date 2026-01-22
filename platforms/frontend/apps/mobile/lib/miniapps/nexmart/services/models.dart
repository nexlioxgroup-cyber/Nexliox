// NexMart Models
// Data models for NexMart mini app

class Product {
  final String id;
  final String name;
  final String description;
  final double price;
  final double discountPrice;
  final String imageUrl;
  final String category;
  final String brand;
  final double rating;
  final int reviewCount;
  final String seller;
  final bool isInStock;
  final bool isPrimeEligible;
  final String deliveryInfo;
  final List<String> images;
  final List<ProductReview> reviews;
  final List<String> features;
  final String about;
  final List<String> categories;

  Product({
    required this.id,
    required this.name,
    required this.description,
    required this.price,
    required this.discountPrice,
    required this.imageUrl,
    required this.category,
    required this.brand,
    required this.rating,
    required this.reviewCount,
    required this.seller,
    required this.isInStock,
    required this.isPrimeEligible,
    required this.deliveryInfo,
    required this.images,
    required this.reviews,
    required this.features,
    required this.about,
    required this.categories,
  });

  Product copyWith({
    String? id,
    String? name,
    String? description,
    double? price,
    double? discountPrice,
    String? imageUrl,
    String? category,
    String? brand,
    double? rating,
    int? reviewCount,
    String? seller,
    bool? isInStock,
    bool? isPrimeEligible,
    String? deliveryInfo,
    List<String>? images,
    List<ProductReview>? reviews,
    List<String>? features,
    String? about,
    List<String>? categories,
  }) {
    return Product(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      price: price ?? this.price,
      discountPrice: discountPrice ?? this.discountPrice,
      imageUrl: imageUrl ?? this.imageUrl,
      category: category ?? this.category,
      brand: brand ?? this.brand,
      rating: rating ?? this.rating,
      reviewCount: reviewCount ?? this.reviewCount,
      seller: seller ?? this.seller,
      isInStock: isInStock ?? this.isInStock,
      isPrimeEligible: isPrimeEligible ?? this.isPrimeEligible,
      deliveryInfo: deliveryInfo ?? this.deliveryInfo,
      images: images ?? this.images,
      reviews: reviews ?? this.reviews,
      features: features ?? this.features,
      about: about ?? this.about,
      categories: categories ?? this.categories,
    );
  }

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      price: json['price']?.toDouble() ?? 0.0,
      discountPrice: json['discountPrice']?.toDouble() ?? 0.0,
      imageUrl: json['imageUrl'] ?? '',
      category: json['category'] ?? '',
      brand: json['brand'] ?? '',
      rating: json['rating']?.toDouble() ?? 0.0,
      reviewCount: json['reviewCount'] ?? 0,
      seller: json['seller'] ?? '',
      isInStock: json['isInStock'] ?? true,
      isPrimeEligible: json['isPrimeEligible'] ?? false,
      deliveryInfo: json['deliveryInfo'] ?? '',
      images: List<String>.from(json['images'] ?? []),
      reviews: (json['reviews'] as List<dynamic>?)
              ?.map((e) => ProductReview.fromJson(e))
              .toList() ??
          [],
      features: List<String>.from(json['features'] ?? []),
      about: json['about'] ?? '',
      categories: List<String>.from(json['categories'] ?? []),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'price': price,
      'discountPrice': discountPrice,
      'imageUrl': imageUrl,
      'category': category,
      'brand': brand,
      'rating': rating,
      'reviewCount': reviewCount,
      'seller': seller,
      'isInStock': isInStock,
      'isPrimeEligible': isPrimeEligible,
      'deliveryInfo': deliveryInfo,
      'images': images,
      'reviews': reviews.map((e) => e.toJson()).toList(),
      'features': features,
      'about': about,
      'categories': categories,
    };
  }

  @override
  String toString() {
    return 'Product(id: $id, name: $name, price: \$${discountPrice.toStringAsFixed(2)})';
  }
}

class ProductReview {
  final String id;
  final String reviewerName;
  final double rating;
  final String title;
  final String comment;
  final String date;
  final int helpfulCount;
  final bool isVerifiedPurchase;

  ProductReview({
    required this.id,
    required this.reviewerName,
    required this.rating,
    required this.title,
    required this.comment,
    required this.date,
    required this.helpfulCount,
    required this.isVerifiedPurchase,
  });

  ProductReview copyWith({
    String? id,
    String? reviewerName,
    double? rating,
    String? title,
    String? comment,
    String? date,
    int? helpfulCount,
    bool? isVerifiedPurchase,
  }) {
    return ProductReview(
      id: id ?? this.id,
      reviewerName: reviewerName ?? this.reviewerName,
      rating: rating ?? this.rating,
      title: title ?? this.title,
      comment: comment ?? this.comment,
      date: date ?? this.date,
      helpfulCount: helpfulCount ?? this.helpfulCount,
      isVerifiedPurchase: isVerifiedPurchase ?? this.isVerifiedPurchase,
    );
  }

  factory ProductReview.fromJson(Map<String, dynamic> json) {
    return ProductReview(
      id: json['id'] ?? '',
      reviewerName: json['reviewerName'] ?? '',
      rating: json['rating']?.toDouble() ?? 0.0,
      title: json['title'] ?? '',
      comment: json['comment'] ?? '',
      date: json['date'] ?? '',
      helpfulCount: json['helpfulCount'] ?? 0,
      isVerifiedPurchase: json['isVerifiedPurchase'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'reviewerName': reviewerName,
      'rating': rating,
      'title': title,
      'comment': comment,
      'date': date,
      'helpfulCount': helpfulCount,
      'isVerifiedPurchase': isVerifiedPurchase,
    };
  }

  @override
  String toString() {
    return 'ProductReview(id: $id, reviewer: $reviewerName, rating: $rating)';
  }
}

class CartItem {
  final String productId;
  final String name;
  final double price;
  final String imageUrl;
  final int quantity;
  final String seller;
  final bool isPrimeEligible;

  CartItem({
    required this.productId,
    required this.name,
    required this.price,
    required this.imageUrl,
    required this.quantity,
    required this.seller,
    required this.isPrimeEligible,
  });

  CartItem copyWith({
    String? productId,
    String? name,
    double? price,
    String? imageUrl,
    int? quantity,
    String? seller,
    bool? isPrimeEligible,
  }) {
    return CartItem(
      productId: productId ?? this.productId,
      name: name ?? this.name,
      price: price ?? this.price,
      imageUrl: imageUrl ?? this.imageUrl,
      quantity: quantity ?? this.quantity,
      seller: seller ?? this.seller,
      isPrimeEligible: isPrimeEligible ?? this.isPrimeEligible,
    );
  }

  factory CartItem.fromJson(Map<String, dynamic> json) {
    return CartItem(
      productId: json['productId'] ?? '',
      name: json['name'] ?? '',
      price: json['price']?.toDouble() ?? 0.0,
      imageUrl: json['imageUrl'] ?? '',
      quantity: json['quantity'] ?? 1,
      seller: json['seller'] ?? '',
      isPrimeEligible: json['isPrimeEligible'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'productId': productId,
      'name': name,
      'price': price,
      'imageUrl': imageUrl,
      'quantity': quantity,
      'seller': seller,
      'isPrimeEligible': isPrimeEligible,
    };
  }

  double get total => price * quantity;

  @override
  String toString() {
    return 'CartItem(productId: $productId, name: $name, quantity: $quantity)';
  }
}

class Order {
  final String id;
  final String orderDate;
  final double totalAmount;
  final String status; // Pending, Shipped, Delivered, Cancelled
  final String deliveryAddress;
  final String paymentMethod;
  final List<OrderItem> items;
  final String trackingNumber;
  final String estimatedDelivery;

  Order({
    required this.id,
    required this.orderDate,
    required this.totalAmount,
    required this.status,
    required this.deliveryAddress,
    required this.paymentMethod,
    required this.items,
    required this.trackingNumber,
    required this.estimatedDelivery,
  });

  Order copyWith({
    String? id,
    String? orderDate,
    double? totalAmount,
    String? status,
    String? deliveryAddress,
    String? paymentMethod,
    List<OrderItem>? items,
    String? trackingNumber,
    String? estimatedDelivery,
  }) {
    return Order(
      id: id ?? this.id,
      orderDate: orderDate ?? this.orderDate,
      totalAmount: totalAmount ?? this.totalAmount,
      status: status ?? this.status,
      deliveryAddress: deliveryAddress ?? this.deliveryAddress,
      paymentMethod: paymentMethod ?? this.paymentMethod,
      items: items ?? this.items,
      trackingNumber: trackingNumber ?? this.trackingNumber,
      estimatedDelivery: estimatedDelivery ?? this.estimatedDelivery,
    );
  }

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'] ?? '',
      orderDate: json['orderDate'] ?? '',
      totalAmount: json['totalAmount']?.toDouble() ?? 0.0,
      status: json['status'] ?? '',
      deliveryAddress: json['deliveryAddress'] ?? '',
      paymentMethod: json['paymentMethod'] ?? '',
      items: (json['items'] as List<dynamic>?)
              ?.map((e) => OrderItem.fromJson(e))
              .toList() ??
          [],
      trackingNumber: json['trackingNumber'] ?? '',
      estimatedDelivery: json['estimatedDelivery'] ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'orderDate': orderDate,
      'totalAmount': totalAmount,
      'status': status,
      'deliveryAddress': deliveryAddress,
      'paymentMethod': paymentMethod,
      'items': items.map((e) => e.toJson()).toList(),
      'trackingNumber': trackingNumber,
      'estimatedDelivery': estimatedDelivery,
    };
  }

  @override
  String toString() {
    return 'Order(id: $id, total: \$${totalAmount.toStringAsFixed(2)}, status: $status)';
  }
}

class OrderItem {
  final String productId;
  final String name;
  final double price;
  final int quantity;
  final String imageUrl;

  OrderItem({
    required this.productId,
    required this.name,
    required this.price,
    required this.quantity,
    required this.imageUrl,
  });

  OrderItem copyWith({
    String? productId,
    String? name,
    double? price,
    int? quantity,
    String? imageUrl,
  }) {
    return OrderItem(
      productId: productId ?? this.productId,
      name: name ?? this.name,
      price: price ?? this.price,
      quantity: quantity ?? this.quantity,
      imageUrl: imageUrl ?? this.imageUrl,
    );
  }

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      productId: json['productId'] ?? '',
      name: json['name'] ?? '',
      price: json['price']?.toDouble() ?? 0.0,
      quantity: json['quantity'] ?? 1,
      imageUrl: json['imageUrl'] ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'productId': productId,
      'name': name,
      'price': price,
      'quantity': quantity,
      'imageUrl': imageUrl,
    };
  }

  @override
  String toString() {
    return 'OrderItem(productId: $productId, name: $name, quantity: $quantity)';
  }
}

class Category {
  final String id;
  final String name;
  final String imageUrl;
  final int productCount;
  final bool isFeatured;

  Category({
    required this.id,
    required this.name,
    required this.imageUrl,
    required this.productCount,
    required this.isFeatured,
  });

  Category copyWith({
    String? id,
    String? name,
    String? imageUrl,
    int? productCount,
    bool? isFeatured,
  }) {
    return Category(
      id: id ?? this.id,
      name: name ?? this.name,
      imageUrl: imageUrl ?? this.imageUrl,
      productCount: productCount ?? this.productCount,
      isFeatured: isFeatured ?? this.isFeatured,
    );
  }

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      imageUrl: json['imageUrl'] ?? '',
      productCount: json['productCount'] ?? 0,
      isFeatured: json['isFeatured'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'imageUrl': imageUrl,
      'productCount': productCount,
      'isFeatured': isFeatured,
    };
  }

  @override
  String toString() {
    return 'Category(id: $id, name: $name, productCount: $productCount)';
  }
}
