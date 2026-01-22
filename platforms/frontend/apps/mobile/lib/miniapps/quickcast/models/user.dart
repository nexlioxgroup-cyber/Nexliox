class User {
  final String id;
  final String name;
  final String handle;
  final String? bio;
  final String? avatarUrl;
  final String? bannerUrl;
  final int followers;
  final int following;
  final bool isVerified;
  final bool isFollowing;
  final DateTime createdAt;
  final String? location;
  final String? website;
  final bool isPrivate;

  User({
    required this.id,
    required this.name,
    required this.handle,
    this.bio,
    this.avatarUrl,
    this.bannerUrl,
    this.followers = 0,
    this.following = 0,
    this.isVerified = false,
    this.isFollowing = false,
    required this.createdAt,
    this.location,
    this.website,
    this.isPrivate = false,
  });

  User copyWith({
    String? id,
    String? name,
    String? handle,
    String? bio,
    String? avatarUrl,
    String? bannerUrl,
    int? followers,
    int? following,
    bool? isVerified,
    bool? isFollowing,
    DateTime? createdAt,
    String? location,
    String? website,
    bool? isPrivate,
  }) {
    return User(
      id: id ?? this.id,
      name: name ?? this.name,
      handle: handle ?? this.handle,
      bio: bio ?? this.bio,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      bannerUrl: bannerUrl ?? this.bannerUrl,
      followers: followers ?? this.followers,
      following: following ?? this.following,
      isVerified: isVerified ?? this.isVerified,
      isFollowing: isFollowing ?? this.isFollowing,
      createdAt: createdAt ?? this.createdAt,
      location: location ?? this.location,
      website: website ?? this.website,
      isPrivate: isPrivate ?? this.isPrivate,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'handle': handle,
      'bio': bio,
      'avatarUrl': avatarUrl,
      'bannerUrl': bannerUrl,
      'followers': followers,
      'following': following,
      'isVerified': isVerified,
      'isFollowing': isFollowing,
      'createdAt': createdAt.millisecondsSinceEpoch,
      'location': location,
      'website': website,
      'isPrivate': isPrivate,
    };
  }

  factory User.fromMap(Map<String, dynamic> map) {
    return User(
      id: map['id'] ?? '',
      name: map['name'] ?? '',
      handle: map['handle'] ?? '',
      bio: map['bio'],
      avatarUrl: map['avatarUrl'],
      bannerUrl: map['bannerUrl'],
      followers: map['followers']?.toInt() ?? 0,
      following: map['following']?.toInt() ?? 0,
      isVerified: map['isVerified'] ?? false,
      isFollowing: map['isFollowing'] ?? false,
      createdAt: DateTime.fromMillisecondsSinceEpoch(map['createdAt']),
      location: map['location'],
      website: map['website'],
      isPrivate: map['isPrivate'] ?? false,
    );
  }

  @override
  String toString() {
    return 'User(id: $id, name: $name, handle: $handle, followers: $followers, following: $following, isVerified: $isVerified, isFollowing: $isFollowing)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is User &&
        other.id == id &&
        other.name == name &&
        other.handle == handle &&
        other.followers == followers &&
        other.following == following &&
        other.isVerified == isVerified &&
        other.isFollowing == isFollowing;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        name.hashCode ^
        handle.hashCode ^
        followers.hashCode ^
        following.hashCode ^
        isVerified.hashCode ^
        isFollowing.hashCode;
  }
}
