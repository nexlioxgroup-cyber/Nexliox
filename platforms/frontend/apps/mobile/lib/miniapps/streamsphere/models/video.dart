class Video {
  final String id;
  final String title;
  final String description;
  final String channelId;
  final String channelName;
  final String channelAvatar;
  final String thumbnailUrl;
  final String videoUrl;
  final Duration duration;
  final int views;
  final int likes;
  final int dislikes;
  final int comments;
  final bool isLiked;
  final bool isDisliked;
  final bool isSubscribed;
  final DateTime uploadDate;
  final String category;
  final List<String> tags;
  final bool isLive;
  final int liveViewers;
  final bool isPremium;

  Video({
    required this.id,
    required this.title,
    required this.description,
    required this.channelId,
    required this.channelName,
    required this.channelAvatar,
    required this.thumbnailUrl,
    required this.videoUrl,
    required this.duration,
    this.views = 0,
    this.likes = 0,
    this.dislikes = 0,
    this.comments = 0,
    this.isLiked = false,
    this.isDisliked = false,
    this.isSubscribed = false,
    required this.uploadDate,
    this.category = '',
    this.tags = const [],
    this.isLive = false,
    this.liveViewers = 0,
    this.isPremium = false,
  });

  Video copyWith({
    String? id,
    String? title,
    String? description,
    String? channelId,
    String? channelName,
    String? channelAvatar,
    String? thumbnailUrl,
    String? videoUrl,
    Duration? duration,
    int? views,
    int? likes,
    int? dislikes,
    int? comments,
    bool? isLiked,
    bool? isDisliked,
    bool? isSubscribed,
    DateTime? uploadDate,
    String? category,
    List<String>? tags,
    bool? isLive,
    int? liveViewers,
    bool? isPremium,
  }) {
    return Video(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      channelId: channelId ?? this.channelId,
      channelName: channelName ?? this.channelName,
      channelAvatar: channelAvatar ?? this.channelAvatar,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      videoUrl: videoUrl ?? this.videoUrl,
      duration: duration ?? this.duration,
      views: views ?? this.views,
      likes: likes ?? this.likes,
      dislikes: dislikes ?? this.dislikes,
      comments: comments ?? this.comments,
      isLiked: isLiked ?? this.isLiked,
      isDisliked: isDisliked ?? this.isDisliked,
      isSubscribed: isSubscribed ?? this.isSubscribed,
      uploadDate: uploadDate ?? this.uploadDate,
      category: category ?? this.category,
      tags: tags ?? this.tags,
      isLive: isLive ?? this.isLive,
      liveViewers: liveViewers ?? this.liveViewers,
      isPremium: isPremium ?? this.isPremium,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'channelId': channelId,
      'channelName': channelName,
      'channelAvatar': channelAvatar,
      'thumbnailUrl': thumbnailUrl,
      'videoUrl': videoUrl,
      'duration': duration.inSeconds,
      'views': views,
      'likes': likes,
      'dislikes': dislikes,
      'comments': comments,
      'isLiked': isLiked,
      'isDisliked': isDisliked,
      'isSubscribed': isSubscribed,
      'uploadDate': uploadDate.millisecondsSinceEpoch,
      'category': category,
      'tags': tags,
      'isLive': isLive,
      'liveViewers': liveViewers,
      'isPremium': isPremium,
    };
  }

  factory Video.fromMap(Map<String, dynamic> map) {
    return Video(
      id: map['id'] ?? '',
      title: map['title'] ?? '',
      description: map['description'] ?? '',
      channelId: map['channelId'] ?? '',
      channelName: map['channelName'] ?? '',
      channelAvatar: map['channelAvatar'] ?? '',
      thumbnailUrl: map['thumbnailUrl'] ?? '',
      videoUrl: map['videoUrl'] ?? '',
      duration: Duration(seconds: map['duration']?.toInt() ?? 0),
      views: map['views']?.toInt() ?? 0,
      likes: map['likes']?.toInt() ?? 0,
      dislikes: map['dislikes']?.toInt() ?? 0,
      comments: map['comments']?.toInt() ?? 0,
      isLiked: map['isLiked'] ?? false,
      isDisliked: map['isDisliked'] ?? false,
      isSubscribed: map['isSubscribed'] ?? false,
      uploadDate: DateTime.fromMillisecondsSinceEpoch(map['uploadDate']),
      category: map['category'] ?? '',
      tags: List<String>.from(map['tags'] ?? []),
      isLive: map['isLive'] ?? false,
      liveViewers: map['liveViewers']?.toInt() ?? 0,
      isPremium: map['isPremium'] ?? false,
    );
  }

  @override
  String toString() {
    return 'Video(id: $id, title: $title, channelName: $channelName, views: $views, likes: $likes)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is Video &&
        other.id == id &&
        other.title == title &&
        other.channelName == channelName &&
        other.views == views &&
        other.likes == likes;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        title.hashCode ^
        channelName.hashCode ^
        views.hashCode ^
        likes.hashCode;
  }
}
