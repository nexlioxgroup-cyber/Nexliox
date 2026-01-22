// QuickCast Models
// Data models for QuickCast mini app

class Tweet {
  final String id;
  final String author;
  final String authorHandle;
  final String content;
  final DateTime timestamp;
  final int likes;
  final int retweets;
  final int comments;
  final bool isLiked;
  final bool isRetweeted;
  final String avatarUrl;
  final String? mediaUrl;

  Tweet({
    required this.id,
    required this.author,
    required this.authorHandle,
    required this.content,
    required this.timestamp,
    required this.likes,
    required this.retweets,
    required this.comments,
    required this.isLiked,
    required this.isRetweeted,
    required this.avatarUrl,
    this.mediaUrl,
  });

  Tweet copyWith({
    String? id,
    String? author,
    String? authorHandle,
    String? content,
    DateTime? timestamp,
    int? likes,
    int? retweets,
    int? comments,
    bool? isLiked,
    bool? isRetweeted,
    String? avatarUrl,
    String? mediaUrl,
  }) {
    return Tweet(
      id: id ?? this.id,
      author: author ?? this.author,
      authorHandle: authorHandle ?? this.authorHandle,
      content: content ?? this.content,
      timestamp: timestamp ?? this.timestamp,
      likes: likes ?? this.likes,
      retweets: retweets ?? this.retweets,
      comments: comments ?? this.comments,
      isLiked: isLiked ?? this.isLiked,
      isRetweeted: isRetweeted ?? this.isRetweeted,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      mediaUrl: mediaUrl ?? this.mediaUrl,
    );
  }

  factory Tweet.fromJson(Map<String, dynamic> json) {
    return Tweet(
      id: json['id'] ?? '',
      author: json['author'] ?? '',
      authorHandle: json['authorHandle'] ?? '',
      content: json['content'] ?? '',
      timestamp: DateTime.tryParse(json['timestamp'] ?? '') ?? DateTime.now(),
      likes: json['likes'] ?? 0,
      retweets: json['retweets'] ?? 0,
      comments: json['comments'] ?? 0,
      isLiked: json['isLiked'] ?? false,
      isRetweeted: json['isRetweeted'] ?? false,
      avatarUrl: json['avatarUrl'] ?? '',
      mediaUrl: json['mediaUrl'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'author': author,
      'authorHandle': authorHandle,
      'content': content,
      'timestamp': timestamp.toIso8601String(),
      'likes': likes,
      'retweets': retweets,
      'comments': comments,
      'isLiked': isLiked,
      'isRetweeted': isRetweeted,
      'avatarUrl': avatarUrl,
      'mediaUrl': mediaUrl,
    };
  }

  @override
  String toString() {
    return 'Tweet(id: $id, author: $author, content: $content, likes: $likes)';
  }
}

class NotificationItem {
  final String id;
  final String type;
  final String username;
  final String displayName;
  final String content;
  final String timestamp;
  final String profileImage;
  final bool isRead;

  NotificationItem({
    required this.id,
    required this.type,
    required this.username,
    required this.displayName,
    required this.content,
    required this.timestamp,
    required this.profileImage,
    required this.isRead,
  });

  NotificationItem copyWith({
    String? id,
    String? type,
    String? username,
    String? displayName,
    String? content,
    String? timestamp,
    String? profileImage,
    bool? isRead,
  }) {
    return NotificationItem(
      id: id ?? this.id,
      type: type ?? this.type,
      username: username ?? this.username,
      displayName: displayName ?? this.displayName,
      content: content ?? this.content,
      timestamp: timestamp ?? this.timestamp,
      profileImage: profileImage ?? this.profileImage,
      isRead: isRead ?? this.isRead,
    );
  }

  factory NotificationItem.fromJson(Map<String, dynamic> json) {
    return NotificationItem(
      id: json['id'] ?? '',
      type: json['type'] ?? '',
      username: json['username'] ?? '',
      displayName: json['displayName'] ?? '',
      content: json['content'] ?? '',
      timestamp: json['timestamp'] ?? '',
      profileImage: json['profileImage'] ?? '',
      isRead: json['isRead'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'type': type,
      'username': username,
      'displayName': displayName,
      'content': content,
      'timestamp': timestamp,
      'profileImage': profileImage,
      'isRead': isRead,
    };
  }

  @override
  String toString() {
    return 'NotificationItem(id: $id, type: $type, username: $username, content: $content)';
  }
}

class TrendingTopic {
  final String name;
  final String category;
  final int tweetCount;
  final bool isFollowing;

  TrendingTopic({
    required this.name,
    required this.category,
    required this.tweetCount,
    required this.isFollowing,
  });

  TrendingTopic copyWith({
    String? name,
    String? category,
    int? tweetCount,
    bool? isFollowing,
  }) {
    return TrendingTopic(
      name: name ?? this.name,
      category: category ?? this.category,
      tweetCount: tweetCount ?? this.tweetCount,
      isFollowing: isFollowing ?? this.isFollowing,
    );
  }

  factory TrendingTopic.fromJson(Map<String, dynamic> json) {
    return TrendingTopic(
      name: json['name'] ?? '',
      category: json['category'] ?? '',
      tweetCount: json['tweetCount'] ?? 0,
      isFollowing: json['isFollowing'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'category': category,
      'tweetCount': tweetCount,
      'isFollowing': isFollowing,
    };
  }

  @override
  String toString() {
    return 'TrendingTopic(name: $name, category: $category, tweetCount: $tweetCount)';
  }
}

class User {
  final String id;
  final String username;
  final String displayName;
  final String profileImage;
  final String bio;
  final int followers;
  final int following;
  final bool isFollowing;

  User({
    required this.id,
    required this.username,
    required this.displayName,
    required this.profileImage,
    required this.bio,
    required this.followers,
    required this.following,
    required this.isFollowing,
  });

  User copyWith({
    String? id,
    String? username,
    String? displayName,
    String? profileImage,
    String? bio,
    int? followers,
    int? following,
    bool? isFollowing,
  }) {
    return User(
      id: id ?? this.id,
      username: username ?? this.username,
      displayName: displayName ?? this.displayName,
      profileImage: profileImage ?? this.profileImage,
      bio: bio ?? this.bio,
      followers: followers ?? this.followers,
      following: following ?? this.following,
      isFollowing: isFollowing ?? this.isFollowing,
    );
  }

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] ?? '',
      username: json['username'] ?? '',
      displayName: json['displayName'] ?? '',
      profileImage: json['profileImage'] ?? '',
      bio: json['bio'] ?? '',
      followers: json['followers'] ?? 0,
      following: json['following'] ?? 0,
      isFollowing: json['isFollowing'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'username': username,
      'displayName': displayName,
      'profileImage': profileImage,
      'bio': bio,
      'followers': followers,
      'following': following,
      'isFollowing': isFollowing,
    };
  }

  @override
  String toString() {
    return 'User(id: $id, username: $username, displayName: $displayName)';
  }
}
