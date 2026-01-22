class Community {
  final String id;
  final String name;
  final String displayName;
  final String description;
  final String? iconUrl;
  final String? bannerUrl;
  final int members;
  final int onlineMembers;
  final int posts;
  final String category;
  final String privacyType; // public, private, restricted
  final bool isNsfw;
  final bool isVerified;
  final bool isSubscribed;
  final bool isModerator;
  final DateTime createdAt;
  final String ownerUserId;
  final List<String> moderators;
  final List<String> tags;

  Community({
    required this.id,
    required this.name,
    required this.displayName,
    required this.description,
    this.iconUrl,
    this.bannerUrl,
    this.members = 0,
    this.onlineMembers = 0,
    this.posts = 0,
    this.category = '',
    this.privacyType = 'public',
    this.isNsfw = false,
    this.isVerified = false,
    this.isSubscribed = false,
    this.isModerator = false,
    required this.createdAt,
    required this.ownerUserId,
    this.moderators = const [],
    this.tags = const [],
  });

  Community copyWith({
    String? id,
    String? name,
    String? displayName,
    String? description,
    String? iconUrl,
    String? bannerUrl,
    int? members,
    int? onlineMembers,
    int? posts,
    String? category,
    String? privacyType,
    bool? isNsfw,
    bool? isVerified,
    bool? isSubscribed,
    bool? isModerator,
    DateTime? createdAt,
    String? ownerUserId,
    List<String>? moderators,
    List<String>? tags,
  }) {
    return Community(
      id: id ?? this.id,
      name: name ?? this.name,
      displayName: displayName ?? this.displayName,
      description: description ?? this.description,
      iconUrl: iconUrl ?? this.iconUrl,
      bannerUrl: bannerUrl ?? this.bannerUrl,
      members: members ?? this.members,
      onlineMembers: onlineMembers ?? this.onlineMembers,
      posts: posts ?? this.posts,
      category: category ?? this.category,
      privacyType: privacyType ?? this.privacyType,
      isNsfw: isNsfw ?? this.isNsfw,
      isVerified: isVerified ?? this.isVerified,
      isSubscribed: isSubscribed ?? this.isSubscribed,
      isModerator: isModerator ?? this.isModerator,
      createdAt: createdAt ?? this.createdAt,
      ownerUserId: ownerUserId ?? this.ownerUserId,
      moderators: moderators ?? this.moderators,
      tags: tags ?? this.tags,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'displayName': displayName,
      'description': description,
      'iconUrl': iconUrl,
      'bannerUrl': bannerUrl,
      'members': members,
      'onlineMembers': onlineMembers,
      'posts': posts,
      'category': category,
      'privacyType': privacyType,
      'isNsfw': isNsfw,
      'isVerified': isVerified,
      'isSubscribed': isSubscribed,
      'isModerator': isModerator,
      'createdAt': createdAt.millisecondsSinceEpoch,
      'ownerUserId': ownerUserId,
      'moderators': moderators,
      'tags': tags,
    };
  }

  factory Community.fromMap(Map<String, dynamic> map) {
    return Community(
      id: map['id'] ?? '',
      name: map['name'] ?? '',
      displayName: map['displayName'] ?? '',
      description: map['description'] ?? '',
      iconUrl: map['iconUrl'],
      bannerUrl: map['bannerUrl'],
      members: map['members']?.toInt() ?? 0,
      onlineMembers: map['onlineMembers']?.toInt() ?? 0,
      posts: map['posts']?.toInt() ?? 0,
      category: map['category'] ?? '',
      privacyType: map['privacyType'] ?? 'public',
      isNsfw: map['isNsfw'] ?? false,
      isVerified: map['isVerified'] ?? false,
      isSubscribed: map['isSubscribed'] ?? false,
      isModerator: map['isModerator'] ?? false,
      createdAt: DateTime.fromMillisecondsSinceEpoch(map['createdAt']),
      ownerUserId: map['ownerUserId'] ?? '',
      moderators: List<String>.from(map['moderators'] ?? []),
      tags: List<String>.from(map['tags'] ?? []),
    );
  }

  @override
  String toString() {
    return 'Community(id: $id, name: $name, displayName: $displayName, members: $members, posts: $posts)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is Community &&
        other.id == id &&
        other.name == name &&
        other.displayName == displayName &&
        other.members == members &&
        other.posts == posts;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        name.hashCode ^
        displayName.hashCode ^
        members.hashCode ^
        posts.hashCode;
  }
}
