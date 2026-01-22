import 'dart:convert';

class Category {
  final String id;
  final String name;
  final String description;
  final String? imageUrl;
  final String? iconUrl;
  final int itemCount; // Number of items in this category
  final String parentId; // For hierarchical categories
  final int level; // Level in the hierarchy (0 for top-level)
  final bool isActive;
  final bool isFeatured;
  final int sortOrder;
  final String createdAt;
  final String updatedAt;
  final Map<String, dynamic>? metadata;

  Category({
    required this.id,
    required this.name,
    required this.description,
    this.imageUrl,
    this.iconUrl,
    required this.itemCount,
    required this.parentId,
    required this.level,
    required this.isActive,
    required this.isFeatured,
    required this.sortOrder,
    required this.createdAt,
    required this.updatedAt,
    this.metadata,
  });

  Category copyWith({
    String? id,
    String? name,
    String? description,
    String? imageUrl,
    String? iconUrl,
    int? itemCount,
    String? parentId,
    int? level,
    bool? isActive,
    bool? isFeatured,
    int? sortOrder,
    String? createdAt,
    String? updatedAt,
    Map<String, dynamic>? metadata,
  }) {
    return Category(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      imageUrl: imageUrl ?? this.imageUrl,
      iconUrl: iconUrl ?? this.iconUrl,
      itemCount: itemCount ?? this.itemCount,
      parentId: parentId ?? this.parentId,
      level: level ?? this.level,
      isActive: isActive ?? this.isActive,
      isFeatured: isFeatured ?? this.isFeatured,
      sortOrder: sortOrder ?? this.sortOrder,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      metadata: metadata ?? this.metadata,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'imageUrl': imageUrl,
      'iconUrl': iconUrl,
      'itemCount': itemCount,
      'parentId': parentId,
      'level': level,
      'isActive': isActive,
      'isFeatured': isFeatured,
      'sortOrder': sortOrder,
      'createdAt': createdAt,
      'updatedAt': updatedAt,
      'metadata': metadata,
    };
  }

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      imageUrl: json['imageUrl'],
      iconUrl: json['iconUrl'],
      itemCount: json['itemCount'] ?? 0,
      parentId: json['parentId'] ?? '',
      level: json['level'] ?? 0,
      isActive: json['isActive'] ?? true,
      isFeatured: json['isFeatured'] ?? false,
      sortOrder: json['sortOrder'] ?? 0,
      createdAt: json['createdAt'] ?? '',
      updatedAt: json['updatedAt'] ?? '',
      metadata: json['metadata']?.cast<String, dynamic>(),
    );
  }

  String toJsonString() {
    return jsonEncode(toJson());
  }

  factory Category.fromJsonString(String jsonString) {
    return Category.fromJson(jsonDecode(jsonString));
  }
}
