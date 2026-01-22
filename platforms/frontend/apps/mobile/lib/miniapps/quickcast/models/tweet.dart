class Tweet {
  final String id;
  final String userId;
  final String userName;
  final String userHandle;
  final String? userAvatar;
  final String content;
  final DateTime createdAt;
  final int likes;
  final int retweets;
  final int replies;
  final bool isLiked;
  final bool isRetweeted;
  final String? imageUrl;
  final String? videoUrl;

  Tweet({
    required this.id,
    required this.userId,
    required this.userName,
    required this.userHandle,
    required this.content,
    required this.createdAt,
    this.likes = 0,
    this.retweets = 0,
    this.replies = 0,
    this.isLiked = false,
    this.isRetweeted = false,
    this.imageUrl,
    this.videoUrl,
    this.userAvatar,
  });

  Tweet copyWith({
    String? id,
    String? userId,
    String? userName,
    String? userHandle,
    String? content,
    DateTime? createdAt,
    int? likes,
    int? retweets,
    int? replies,
    bool? isLiked,
    bool? isRetweeted,
    String? imageUrl,
    String? videoUrl,
    String? userAvatar,
  }) {
    return Tweet(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      userHandle: userHandle ?? this.userHandle,
      content: content ?? this.content,
      createdAt: createdAt ?? this.createdAt,
      likes: likes ?? this.likes,
      retweets: retweets ?? this.retweets,
      replies: replies ?? this.replies,
      isLiked: isLiked ?? this.isLiked,
      isRetweeted: isRetweeted ?? this.isRetweeted,
      imageUrl: imageUrl ?? this.imageUrl,
      videoUrl: videoUrl ?? this.videoUrl,
      userAvatar: userAvatar ?? this.userAvatar,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'userId': userId,
      'userName': userName,
      'userHandle': userHandle,
      'content': content,
      'createdAt': createdAt.millisecondsSinceEpoch,
      'likes': likes,
      'retweets': retweets,
      'replies': replies,
      'isLiked': isLiked,
      'isRetweeted': isRetweeted,
      'imageUrl': imageUrl,
      'videoUrl': videoUrl,
      'userAvatar': userAvatar,
    };
  }

  factory Tweet.fromMap(Map<String, dynamic> map) {
    return Tweet(
      id: map['id'] ?? '',
      userId: map['userId'] ?? '',
      userName: map['userName'] ?? '',
      userHandle: map['userHandle'] ?? '',
      content: map['content'] ?? '',
      createdAt: DateTime.fromMillisecondsSinceEpoch(map['createdAt']),
      likes: map['likes']?.toInt() ?? 0,
      retweets: map['retweets']?.toInt() ?? 0,
      replies: map['replies']?.toInt() ?? 0,
      isLiked: map['isLiked'] ?? false,
      isRetweeted: map['isRetweeted'] ?? false,
      imageUrl: map['imageUrl'],
      userAvatar: map['userAvatar'],
      videoUrl: map['videoUrl'],
    );
  }

  @override
  String toString() {
    return 'Tweet(id: $id, userId: $userId, userName: $userName, userHandle: $userHandle, userAvatar: $userAvatar, content: $content, createdAt: $createdAt, likes: $likes, retweets: $retweets, replies: $replies, isLiked: $isLiked, isRetweeted: $isRetweeted, imageUrl: $imageUrl, videoUrl: $videoUrl)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is Tweet &&
        other.id == id &&
        other.userId == userId &&
        other.userName == userName &&
        other.userHandle == userHandle &&
        other.userAvatar == userAvatar &&
        other.content == content &&
        other.createdAt == createdAt &&
        other.likes == likes &&
        other.retweets == retweets &&
        other.replies == replies &&
        other.isLiked == isLiked &&
        other.isRetweeted == isRetweeted &&
        other.imageUrl == imageUrl &&
        other.videoUrl == videoUrl;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        userId.hashCode ^
        userName.hashCode ^
        userHandle.hashCode ^
        userAvatar.hashCode ^
        content.hashCode ^
        createdAt.hashCode ^
        likes.hashCode ^
        retweets.hashCode ^
        replies.hashCode ^
        isLiked.hashCode ^
        isRetweeted.hashCode ^
        imageUrl.hashCode ^
        videoUrl.hashCode;
  }
}
