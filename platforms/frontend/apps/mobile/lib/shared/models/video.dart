import 'dart:convert';

class Video {
  final String id;
  final String title;
  final String description;
  final String authorId;
  final String authorName;
  final String videoUrl;
  final String thumbnailUrl;
  final String? previewUrl;
  final int duration; // in seconds
  final int viewsCount;
  final int likesCount;
  final int commentsCount;
  final int sharesCount;
  final bool isLiked;
  final bool isBookmarked;
  final String category;
  final List<String> tags;
  final String privacy; // 'public', 'private', 'unlisted'
  final String license;
  final String language;
  final String createdAt;
  final String updatedAt;
  final bool isLive;
  final bool isPremiere;
  final bool isSubscribed;

  Video({
    required this.id,
    required this.title,
    required this.description,
    required this.authorId,
    required this.authorName,
    required this.videoUrl,
    required this.thumbnailUrl,
    this.previewUrl,
    required this.duration,
    required this.viewsCount,
    required this.likesCount,
    required this.commentsCount,
    required this.sharesCount,
    required this.isLiked,
    required this.isBookmarked,
    required this.category,
    required this.tags,
    required this.privacy,
    required this.license,
    required this.language,
    required this.createdAt,
    required this.updatedAt,
    required this.isLive,
    required this.isPremiere,
    required this.isSubscribed,
  });

  Video copyWith({
    String? id,
    String? title,
    String? description,
    String? authorId,
    String? authorName,
    String? videoUrl,
    String? thumbnailUrl,
    String? previewUrl,
    int? duration,
    int? viewsCount,
    int? likesCount,
    int? commentsCount,
    int? sharesCount,
    bool? isLiked,
    bool? isBookmarked,
    String? category,
    List<String>? tags,
    String? privacy,
    String? license,
    String? language,
    String? createdAt,
    String? updatedAt,
    bool? isLive,
    bool? isPremiere,
    bool? isSubscribed,
  }) {
    return Video(
      id: id ?? this.id,
      title: title ?? this.title,
      description: description ?? this.description,
      authorId: authorId ?? this.authorId,
      authorName: authorName ?? this.authorName,
      videoUrl: videoUrl ?? this.videoUrl,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      previewUrl: previewUrl ?? this.previewUrl,
      duration: duration ?? this.duration,
      viewsCount: viewsCount ?? this.viewsCount,
      likesCount: likesCount ?? this.likesCount,
      commentsCount: commentsCount ?? this.commentsCount,
      sharesCount: sharesCount ?? this.sharesCount,
      isLiked: isLiked ?? this.isLiked,
      isBookmarked: isBookmarked ?? this.isBookmarked,
      category: category ?? this.category,
      tags: tags ?? this.tags,
      privacy: privacy ?? this.privacy,
      license: license ?? this.license,
      language: language ?? this.language,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      isLive: isLive ?? this.isLive,
      isPremiere: isPremiere ?? this.isPremiere,
      isSubscribed: isSubscribed ?? this.isSubscribed,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'authorId': authorId,
      'authorName': authorName,
      'videoUrl': videoUrl,
      'thumbnailUrl': thumbnailUrl,
      'previewUrl': previewUrl,
      'duration': duration,
      'viewsCount': viewsCount,
      'likesCount': likesCount,
      'commentsCount': commentsCount,
      'sharesCount': sharesCount,
      'isLiked': isLiked,
      'isBookmarked': isBookmarked,
      'category': category,
      'tags': tags,
      'privacy': privacy,
      'license': license,
      'language': language,
      'createdAt': createdAt,
      'updatedAt': updatedAt,
      'isLive': isLive,
      'isPremiere': isPremiere,
      'isSubscribed': isSubscribed,
    };
  }

  factory Video.fromJson(Map<String, dynamic> json) {
    return Video(
      id: json['id'] ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      authorId: json['authorId'] ?? '',
      authorName: json['authorName'] ?? '',
      videoUrl: json['videoUrl'] ?? '',
      thumbnailUrl: json['thumbnailUrl'] ?? '',
      previewUrl: json['previewUrl'],
      duration: json['duration'] ?? 0,
      viewsCount: json['viewsCount'] ?? 0,
      likesCount: json['likesCount'] ?? 0,
      commentsCount: json['commentsCount'] ?? 0,
      sharesCount: json['sharesCount'] ?? 0,
      isLiked: json['isLiked'] ?? false,
      isBookmarked: json['isBookmarked'] ?? false,
      category: json['category'] ?? '',
      tags: List<String>.from(json['tags'] ?? []),
      privacy: json['privacy'] ?? 'public',
      license: json['license'] ?? 'standard',
      language: json['language'] ?? 'en',
      createdAt: json['createdAt'] ?? '',
      updatedAt: json['updatedAt'] ?? '',
      isLive: json['isLive'] ?? false,
      isPremiere: json['isPremiere'] ?? false,
      isSubscribed: json['isSubscribed'] ?? false,
    );
  }

  String toJsonString() {
    return jsonEncode(toJson());
  }

  factory Video.fromJsonString(String jsonString) {
    return Video.fromJson(jsonDecode(jsonString));
  }
}
