class Post {
  final String id;
  final String userId;
  final String userName;
  final String userHandle;
  final String? caption;
  final String? imageUrl;
  final String? videoUrl;
  final List<String> tags;
  final DateTime createdAt;
  final int likes;
  final int comments;
  final int shares;
  final bool isLiked;
  final bool isBookmarked;
  final String location;
  final int views;
  final bool isVerified;
  final String? userAvatar;
  final List<String> mentions;
  final String privacy; // public, followers, private
  final Duration? duration; // for video posts
  final String? filterApplied;

  Post({
    required this.id,
    required this.userId,
    required this.userName,
    required this.userHandle,
    this.caption,
    this.imageUrl,
    this.videoUrl,
    this.tags = const [],
    required this.createdAt,
    this.likes = 0,
    this.comments = 0,
    this.shares = 0,
    this.isLiked = false,
    this.isBookmarked = false,
    this.location = '',
    this.views = 0,
    this.isVerified = false,
    this.userAvatar,
    this.mentions = const [],
    this.privacy = 'public',
    this.duration,
    this.filterApplied,
  });

  Post copyWith({
    String? id,
    String? userId,
    String? userName,
    String? userHandle,
    String? caption,
    String? imageUrl,
    String? videoUrl,
    List<String>? tags,
    DateTime? createdAt,
    int? likes,
    int? comments,
    int? shares,
    bool? isLiked,
    bool? isBookmarked,
    String? location,
    int? views,
    bool? isVerified,
    String? userAvatar,
    List<String>? mentions,
    String? privacy,
    Duration? duration,
    String? filterApplied,
  }) {
    return Post(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      userHandle: userHandle ?? this.userHandle,
      caption: caption ?? this.caption,
      imageUrl: imageUrl ?? this.imageUrl,
      videoUrl: videoUrl ?? this.videoUrl,
      tags: tags ?? this.tags,
      createdAt: createdAt ?? this.createdAt,
      likes: likes ?? this.likes,
      comments: comments ?? this.comments,
      shares: shares ?? this.shares,
      isLiked: isLiked ?? this.isLiked,
      isBookmarked: isBookmarked ?? this.isBookmarked,
      location: location ?? this.location,
      views: views ?? this.views,
      isVerified: isVerified ?? this.isVerified,
      userAvatar: userAvatar ?? this.userAvatar,
      mentions: mentions ?? this.mentions,
      privacy: privacy ?? this.privacy,
      duration: duration ?? this.duration,
      filterApplied: filterApplied ?? this.filterApplied,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'userId': userId,
      'userName': userName,
      'userHandle': userHandle,
      'caption': caption,
      'imageUrl': imageUrl,
      'videoUrl': videoUrl,
      'tags': tags,
      'createdAt': createdAt.millisecondsSinceEpoch,
      'likes': likes,
      'comments': comments,
      'shares': shares,
      'isLiked': isLiked,
      'isBookmarked': isBookmarked,
      'location': location,
      'views': views,
      'isVerified': isVerified,
      'userAvatar': userAvatar,
      'mentions': mentions,
      'privacy': privacy,
      'duration': duration?.inSeconds,
      'filterApplied': filterApplied,
    };
  }

  factory Post.fromMap(Map<String, dynamic> map) {
    return Post(
      id: map['id'] ?? '',
      userId: map['userId'] ?? '',
      userName: map['userName'] ?? '',
      userHandle: map['userHandle'] ?? '',
      caption: map['caption'],
      imageUrl: map['imageUrl'],
      videoUrl: map['videoUrl'],
      tags: List<String>.from(map['tags'] ?? []),
      createdAt: DateTime.fromMillisecondsSinceEpoch(map['createdAt']),
      likes: map['likes']?.toInt() ?? 0,
      comments: map['comments']?.toInt() ?? 0,
      shares: map['shares']?.toInt() ?? 0,
      isLiked: map['isLiked'] ?? false,
      isBookmarked: map['isBookmarked'] ?? false,
      location: map['location'] ?? '',
      views: map['views']?.toInt() ?? 0,
      isVerified: map['isVerified'] ?? false,
      userAvatar: map['userAvatar'],
      mentions: List<String>.from(map['mentions'] ?? []),
      privacy: map['privacy'] ?? 'public',
      duration:
          map['duration'] != null ? Duration(seconds: map['duration']) : null,
      filterApplied: map['filterApplied'],
    );
  }

  @override
  String toString() {
    return 'Post(id: $id, userName: $userName, likes: $likes, comments: $comments)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is Post &&
        other.id == id &&
        other.userName == userName &&
        other.likes == likes &&
        other.comments == comments;
  }

  @override
  int get hashCode {
    return id.hashCode ^ userName.hashCode ^ likes.hashCode ^ comments.hashCode;
  }
}
