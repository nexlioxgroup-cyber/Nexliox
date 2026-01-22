import 'dart:convert';

class Product {
  final String id;
  final String name;
  final String description;
  final double price;
  final double? salePrice;
  final String currency;
  final String category;
  final String subcategory;
  final List<String> images;
  final String mainImage;
  final double rating;
  final int reviewCount;
  final int stockQuantity;
  final bool inStock;
  final bool isFeatured;
  final bool isOnSale;
  final String brand;
  final String sellerId;
  final String sellerName;
  final String? sellerAvatar;
  final String createdAt;
  final String updatedAt;
  final List<String> tags;
  final String? specifications;
  final String? warrantyInfo;
  final String? shippingInfo;

  Product({
    required this.id,
    required this.name,
    required this.description,
    required this.price,
    this.salePrice,
    required this.currency,
    required this.category,
    required this.subcategory,
    required this.images,
    required this.mainImage,
    required this.rating,
    required this.reviewCount,
    required this.stockQuantity,
    required this.inStock,
    required this.isFeatured,
    required this.isOnSale,
    required this.brand,
    required this.sellerId,
    required this.sellerName,
    this.sellerAvatar,
    required this.createdAt,
    required this.updatedAt,
    required this.tags,
    this.specifications,
    this.warrantyInfo,
    this.shippingInfo,
  });

  Product copyWith({
    String? id,
    String? name,
    String? description,
    double? price,
    double? salePrice,
    String? currency,
    String? category,
    String? subcategory,
    List<String>? images,
    String? mainImage,
    double? rating,
    int? reviewCount,
    int? stockQuantity,
    bool? inStock,
    bool? isFeatured,
    bool? isOnSale,
    String? brand,
    String? sellerId,
    String? sellerName,
    String? sellerAvatar,
    String? createdAt,
    String? updatedAt,
    List<String>? tags,
    String? specifications,
    String? warrantyInfo,
    String? shippingInfo,
  }) {
    return Product(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      price: price ?? this.price,
      salePrice: salePrice ?? this.salePrice,
      currency: currency ?? this.currency,
      category: category ?? this.category,
      subcategory: subcategory ?? this.subcategory,
      images: images ?? this.images,
      mainImage: mainImage ?? this.mainImage,
      rating: rating ?? this.rating,
      reviewCount: reviewCount ?? this.reviewCount,
      stockQuantity: stockQuantity ?? this.stockQuantity,
      inStock: inStock ?? this.inStock,
      isFeatured: isFeatured ?? this.isFeatured,
      isOnSale: isOnSale ?? this.isOnSale,
      brand: brand ?? this.brand,
      sellerId: sellerId ?? this.sellerId,
      sellerName: sellerName ?? this.sellerName,
      sellerAvatar: sellerAvatar ?? this.sellerAvatar,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      tags: tags ?? this.tags,
      specifications: specifications ?? this.specifications,
      warrantyInfo: warrantyInfo ?? this.warrantyInfo,
      shippingInfo: shippingInfo ?? this.shippingInfo,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'price': price,
      'salePrice': salePrice,
      'currency': currency,
      'category': category,
      'subcategory': subcategory,
      'images': images,
      'mainImage': mainImage,
      'rating': rating,
      'reviewCount': reviewCount,
      'stockQuantity': stockQuantity,
      'inStock': inStock,
      'isFeatured': isFeatured,
      'isOnSale': isOnSale,
      'brand': brand,
      'sellerId': sellerId,
      'sellerName': sellerName,
      'sellerAvatar': sellerAvatar,
      'createdAt': createdAt,
      'updatedAt': updatedAt,
      'tags': tags,
      'specifications': specifications,
      'warrantyInfo': warrantyInfo,
      'shippingInfo': shippingInfo,
    };
  }

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      price: json['price']?.toDouble() ?? 0.0,
      salePrice: json['salePrice']?.toDouble(),
      currency: json['currency'] ?? 'USD',
      category: json['category'] ?? '',
      subcategory: json['subcategory'] ?? '',
      images: List<String>.from(json['images'] ?? []),
      mainImage: json['mainImage'] ?? '',
      rating: json['rating']?.toDouble() ?? 0.0,
      reviewCount: json['reviewCount'] ?? 0,
      stockQuantity: json['stockQuantity'] ?? 0,
      inStock: json['inStock'] ?? false,
      isFeatured: json['isFeatured'] ?? false,
      isOnSale: json['isOnSale'] ?? false,
      brand: json['brand'] ?? '',
      sellerId: json['sellerId'] ?? '',
      sellerName: json['sellerName'] ?? '',
      sellerAvatar: json['sellerAvatar'],
      createdAt: json['createdAt'] ?? '',
      updatedAt: json['updatedAt'] ?? '',
      tags: List<String>.from(json['tags'] ?? []),
      specifications: json['specifications'],
      warrantyInfo: json['warrantyInfo'],
      shippingInfo: json['shippingInfo'],
    );
  }

  String toJsonString() {
    return jsonEncode(toJson());
  }

  factory Product.fromJsonString(String jsonString) {
    return Product.fromJson(jsonDecode(jsonString));
  }
}
