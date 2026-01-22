// StreamSphere Models
// Data models for StreamSphere mini app

class Video {
  final String id;
  final String title;
  final String description;
  final String channelName;
  final String channelId;
  final String thumbnailUrl;
  final String videoUrl;
  final int views;
  final String uploadDate;
  final int duration; // in seconds
  final int likes;
  final int dislikes;
  final int comments;
  final bool isLiked;
  final bool isDisliked;
  final bool isSubscribed;

  Video({
    required this.id,
    required this.title,
    required this.description,
    required this.channelName,
    required this.channelId,
    required this.thumbnailUrl,
    required this.videoUrl,
    required this.views,
    required this.uploadDate,
    required this.duration,
    required this.likes,
    required this.dislikes,
    required this.comments,
    required this.isLiked,
    required this.isDisliked,
    required this.isSubscribed,
  });

  Video copyWith({
    String? id,
    String? title,
    String? description,
    String? channelName,
    String? channelId,
    String? thumbnailUrl,
    String? videoUrl,
    int? views,
    String? uploadDate,
    int? duration,
    int? likes,
    int? dislikes,
    int? comments,
    bool? isLiked,
    bool? isDisliked,
    bool? isSubscribed,
  }) {
    return Video(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      channelName: channelName ?? this.channelName,
      channelId: channelId ?? this.channelId,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      videoUrl: videoUrl ?? this.videoUrl,
      views: views ?? this.views,
      uploadDate: uploadDate ?? this.uploadDate,
      duration: duration ?? this.duration,
      likes: likes ?? this.likes,
      dislikes: dislikes ?? this.dislikes,
      comments: comments ?? this.comments,
      isLiked: isLiked ?? this.isLiked,
      isDisliked: isDisliked ?? this.isDisliked,
      isSubscribed: isSubscribed ?? this.isSubscribed,
    );
  }

  factory Video.fromJson(Map<String, dynamic> json) {
    return Video(
      id: json['id'] ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      channelName: json['channelName'] ?? '',
      channelId: json['channelId'] ?? '',
      thumbnailUrl: json['thumbnailUrl'] ?? '',
      videoUrl: json['videoUrl'] ?? '',
      views: json['views'] ?? 0,
      uploadDate: json['uploadDate'] ?? '',
      duration: json['duration'] ?? 0,
      likes: json['likes'] ?? 0,
      dislikes: json['dislikes'] ?? 0,
      comments: json['comments'] ?? 0,
      isLiked: json['isLiked'] ?? false,
      isDisliked: json['isDisliked'] ?? false,
      isSubscribed: json['isSubscribed'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'channelName': channelName,
      'channelId': channelId,
      'thumbnailUrl': thumbnailUrl,
      'videoUrl': videoUrl,
      'views': views,
      'uploadDate': uploadDate,
      'duration': duration,
      'likes': likes,
      'dislikes': dislikes,
      'comments': comments,
      'isLiked': isLiked,
      'isDisliked': isDisliked,
      'isSubscribed': isSubscribed,
    };
  }

  @override
  String toString() {
    return 'Video(id: $id, title: $title, channelName: $channelName, views: $views)';
  }
}

class Channel {
  final String id;
  final String name;
  final String description;
  final String avatarUrl;
  final String bannerUrl;
  final int subscriberCount;
  final bool isSubscribed;

  Channel({
    required this.id,
    required this.name,
    required this.description,
    required this.avatarUrl,
    required this.bannerUrl,
    required this.subscriberCount,
    required this.isSubscribed,
  });

  Channel copyWith({
    String? id,
    String? name,
    String? description,
    String? avatarUrl,
    String? bannerUrl,
    int? subscriberCount,
    bool? isSubscribed,
  }) {
    return Channel(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      bannerUrl: bannerUrl ?? this.bannerUrl,
      subscriberCount: subscriberCount ?? this.subscriberCount,
      isSubscribed: isSubscribed ?? this.isSubscribed,
    );
  }

  factory Channel.fromJson(Map<String, dynamic> json) {
    return Channel(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      avatarUrl: json['avatarUrl'] ?? '',
      bannerUrl: json['bannerUrl'] ?? '',
      subscriberCount: json['subscriberCount'] ?? 0,
      isSubscribed: json['isSubscribed'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'avatarUrl': avatarUrl,
      'bannerUrl': bannerUrl,
      'subscriberCount': subscriberCount,
      'isSubscribed': isSubscribed,
    };
  }

  @override
  String toString() {
    return 'Channel(id: $id, name: $name, subscriberCount: $subscriberCount)';
  }
}

class Comment {
  final String id;
  final String author;
  final String authorAvatar;
  final String content;
  final String timestamp;
  final int likes;
  final int replyCount;
  final bool isLiked;

  Comment({
    required this.id,
    required this.author,
    required this.authorAvatar,
    required this.content,
    required this.timestamp,
    required this.likes,
    required this.replyCount,
    required this.isLiked,
  });

  Comment copyWith({
    String? id,
    String? author,
    String? authorAvatar,
    String? content,
    String? timestamp,
    int? likes,
    int? replyCount,
    bool? isLiked,
  }) {
    return Comment(
      id: id ?? this.id,
      author: author ?? this.author,
      authorAvatar: authorAvatar ?? this.authorAvatar,
      content: content ?? this.content,
      timestamp: timestamp ?? this.timestamp,
      likes: likes ?? this.likes,
      replyCount: replyCount ?? this.replyCount,
      isLiked: isLiked ?? this.isLiked,
    );
  }

  factory Comment.fromJson(Map<String, dynamic> json) {
    return Comment(
      id: json['id'] ?? '',
      author: json['author'] ?? '',
      authorAvatar: json['authorAvatar'] ?? '',
      content: json['content'] ?? '',
      timestamp: json['timestamp'] ?? '',
      likes: json['likes'] ?? 0,
      replyCount: json['replyCount'] ?? 0,
      isLiked: json['isLiked'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'author': author,
      'authorAvatar': authorAvatar,
      'content': content,
      'timestamp': timestamp,
      'likes': likes,
      'replyCount': replyCount,
      'isLiked': isLiked,
    };
  }

  @override
  String toString() {
    return 'Comment(id: $id, author: $author, content: $content)';
  }
}

class Playlist {
  final String id;
  final String title;
  final String description;
  final String thumbnailUrl;
  final int videoCount;
  final String creatorName;

  Playlist({
    required this.id,
    required this.title,
    required this.description,
    required this.thumbnailUrl,
    required this.videoCount,
    required this.creatorName,
  });

  Playlist copyWith({
    String? id,
    String? title,
    String? description,
    String? thumbnailUrl,
    int? videoCount,
    String? creatorName,
  }) {
    return Playlist(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      videoCount: videoCount ?? this.videoCount,
      creatorName: creatorName ?? this.creatorName,
    );
  }

  factory Playlist.fromJson(Map<String, dynamic> json) {
    return Playlist(
      id: json['id'] ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      thumbnailUrl: json['thumbnailUrl'] ?? '',
      videoCount: json['videoCount'] ?? 0,
      creatorName: json['creatorName'] ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'thumbnailUrl': thumbnailUrl,
      'videoCount': videoCount,
      'creatorName': creatorName,
    };
  }

  @override
  String toString() {
    return 'Playlist(id: $id, title: $title, videoCount: $videoCount)';
  }
}
