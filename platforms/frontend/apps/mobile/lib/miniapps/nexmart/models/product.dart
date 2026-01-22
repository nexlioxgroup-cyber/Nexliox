class Product {
  final String id;
  final String name;
  final String description;
  final String sellerId;
  final String sellerName;
  final double price;
  final double? originalPrice;
  final double rating;
  final int numberOfRatings;
  final int stockQuantity;
  final String category;
  final List<String> images;
  final List<String> tags;
  final String? brand;
  final String? specifications;
  final String condition; // new, used, refurbished
  final bool isAvailable;
  final bool isPrimeEligible;
  final String? deliveryInfo;
  final DateTime createdAt;
  final DateTime updatedAt;
  final bool isVerifiedSeller;
  final String? warrantyInfo;

  Product({
    required this.id,
    required this.name,
    required this.description,
    required this.sellerId,
    required this.sellerName,
    required this.price,
    this.originalPrice,
    this.rating = 0.0,
    this.numberOfRatings = 0,
    this.stockQuantity = 0,
    this.category = '',
    this.images = const [],
    this.tags = const [],
    this.brand,
    this.specifications,
    this.condition = 'new',
    this.isAvailable = true,
    this.isPrimeEligible = false,
    this.deliveryInfo,
    required this.createdAt,
    required this.updatedAt,
    this.isVerifiedSeller = false,
    this.warrantyInfo,
  });

  Product copyWith({
    String? id,
    String? name,
    String? description,
    String? sellerId,
    String? sellerName,
    double? price,
    double? originalPrice,
    double? rating,
    int? numberOfRatings,
    int? stockQuantity,
    String? category,
    List<String>? images,
    List<String>? tags,
    String? brand,
    String? specifications,
    String? condition,
    bool? isAvailable,
    bool? isPrimeEligible,
    String? deliveryInfo,
    DateTime? createdAt,
    DateTime? updatedAt,
    bool? isVerifiedSeller,
    String? warrantyInfo,
  }) {
    return Product(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      sellerId: sellerId ?? this.sellerId,
      sellerName: sellerName ?? this.sellerName,
      price: price ?? this.price,
      originalPrice: originalPrice ?? this.originalPrice,
      rating: rating ?? this.rating,
      numberOfRatings: numberOfRatings ?? this.numberOfRatings,
      stockQuantity: stockQuantity ?? this.stockQuantity,
      category: category ?? this.category,
      images: images ?? this.images,
      tags: tags ?? this.tags,
      brand: brand ?? this.brand,
      specifications: specifications ?? this.specifications,
      condition: condition ?? this.condition,
      isAvailable: isAvailable ?? this.isAvailable,
      isPrimeEligible: isPrimeEligible ?? this.isPrimeEligible,
      deliveryInfo: deliveryInfo ?? this.deliveryInfo,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      isVerifiedSeller: isVerifiedSeller ?? this.isVerifiedSeller,
      warrantyInfo: warrantyInfo ?? this.warrantyInfo,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'sellerId': sellerId,
      'sellerName': sellerName,
      'price': price,
      'originalPrice': originalPrice,
      'rating': rating,
      'numberOfRatings': numberOfRatings,
      'stockQuantity': stockQuantity,
      'category': category,
      'images': images,
      'tags': tags,
      'brand': brand,
      'specifications': specifications,
      'condition': condition,
      'isAvailable': isAvailable,
      'isPrimeEligible': isPrimeEligible,
      'deliveryInfo': deliveryInfo,
      'createdAt': createdAt.millisecondsSinceEpoch,
      'updatedAt': updatedAt.millisecondsSinceEpoch,
      'isVerifiedSeller': isVerifiedSeller,
      'warrantyInfo': warrantyInfo,
    };
  }

  factory Product.fromMap(Map<String, dynamic> map) {
    return Product(
      id: map['id'] ?? '',
      name: map['name'] ?? '',
      description: map['description'] ?? '',
      sellerId: map['sellerId'] ?? '',
      sellerName: map['sellerName'] ?? '',
      price: map['price']?.toDouble() ?? 0.0,
      originalPrice: map['originalPrice']?.toDouble(),
      rating: map['rating']?.toDouble() ?? 0.0,
      numberOfRatings: map['numberOfRatings']?.toInt() ?? 0,
      stockQuantity: map['stockQuantity']?.toInt() ?? 0,
      category: map['category'] ?? '',
      images: List<String>.from(map['images'] ?? []),
      tags: List<String>.from(map['tags'] ?? []),
      brand: map['brand'],
      specifications: map['specifications'],
      condition: map['condition'] ?? 'new',
      isAvailable: map['isAvailable'] ?? true,
      isPrimeEligible: map['isPrimeEligible'] ?? false,
      deliveryInfo: map['deliveryInfo'],
      createdAt: DateTime.fromMillisecondsSinceEpoch(map['createdAt']),
      updatedAt: DateTime.fromMillisecondsSinceEpoch(map['updatedAt']),
      isVerifiedSeller: map['isVerifiedSeller'] ?? false,
      warrantyInfo: map['warrantyInfo'],
    );
  }

  @override
  String toString() {
    return 'Product(id: $id, name: $name, price: $price, rating: $rating, stock: $stockQuantity)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is Product &&
        other.id == id &&
        other.name == name &&
        other.price == price &&
        other.rating == rating &&
        other.stockQuantity == stockQuantity;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        name.hashCode ^
        price.hashCode ^
        rating.hashCode ^
        stockQuantity.hashCode;
  }
}
