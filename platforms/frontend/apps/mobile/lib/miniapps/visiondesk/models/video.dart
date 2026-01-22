class VideoAnalytics {
  final String id;
  final String videoId;
  final String title;
  final String channelId;
  final String channelName;
  final String thumbnailUrl;
  final String videoUrl;
  final Duration duration;
  final int views;
  final int likes;
  final int dislikes;
  final int comments;
  final int shares;
  final int subscribersGained;
  final int subscribersLost;
  final double engagementRate;
  final double averageWatchTime;
  final int watchTimeMinutes;
  final int impressions;
  final double impressionClickThroughRate;
  final int likesPerView;
  final int commentsPerView;
  final int sharesPerView;
  final int averageViewDuration;
  final int retentionRate;
  final List<VideoRevenue> revenue;
  final DateTime createdAt;
  final DateTime updatedAt;
  final String status; // published, processing, scheduled, etc.
  final String privacyStatus; // public, private, unlisted
  final String category;
  final List<String> tags;

  VideoAnalytics({
    required this.id,
    required this.videoId,
    required this.title,
    required this.channelId,
    required this.channelName,
    required this.thumbnailUrl,
    required this.videoUrl,
    required this.duration,
    this.views = 0,
    this.likes = 0,
    this.dislikes = 0,
    this.comments = 0,
    this.shares = 0,
    this.subscribersGained = 0,
    this.subscribersLost = 0,
    this.engagementRate = 0.0,
    this.averageWatchTime = 0.0,
    this.watchTimeMinutes = 0,
    this.impressions = 0,
    this.impressionClickThroughRate = 0.0,
    this.likesPerView = 0,
    this.commentsPerView = 0,
    this.sharesPerView = 0,
    this.averageViewDuration = 0,
    this.retentionRate = 0,
    this.revenue = const [],
    required this.createdAt,
    required this.updatedAt,
    this.status = 'published',
    this.privacyStatus = 'public',
    this.category = '',
    this.tags = const [],
  });

  VideoAnalytics copyWith({
    String? id,
    String? videoId,
    String? title,
    String? channelId,
    String? channelName,
    String? thumbnailUrl,
    String? videoUrl,
    Duration? duration,
    int? views,
    int? likes,
    int? dislikes,
    int? comments,
    int? shares,
    int? subscribersGained,
    int? subscribersLost,
    double? engagementRate,
    double? averageWatchTime,
    int? watchTimeMinutes,
    int? impressions,
    double? impressionClickThroughRate,
    int? likesPerView,
    int? commentsPerView,
    int? sharesPerView,
    int? averageViewDuration,
    int? retentionRate,
    List<VideoRevenue>? revenue,
    DateTime? createdAt,
    DateTime? updatedAt,
    String? status,
    String? privacyStatus,
    String? category,
    List<String>? tags,
  }) {
    return VideoAnalytics(
      id: id ?? this.id,
      videoId: videoId ?? this.videoId,
      title: title ?? this.title,
      channelId: channelId ?? this.channelId,
      channelName: channelName ?? this.channelName,
      thumbnailUrl: thumbnailUrl ?? this.thumbnailUrl,
      videoUrl: videoUrl ?? this.videoUrl,
      duration: duration ?? this.duration,
      views: views ?? this.views,
      likes: likes ?? this.likes,
      dislikes: dislikes ?? this.dislikes,
      comments: comments ?? this.comments,
      shares: shares ?? this.shares,
      subscribersGained: subscribersGained ?? this.subscribersGained,
      subscribersLost: subscribersLost ?? this.subscribersLost,
      engagementRate: engagementRate ?? this.engagementRate,
      averageWatchTime: averageWatchTime ?? this.averageWatchTime,
      watchTimeMinutes: watchTimeMinutes ?? this.watchTimeMinutes,
      impressions: impressions ?? this.impressions,
      impressionClickThroughRate:
          impressionClickThroughRate ?? this.impressionClickThroughRate,
      likesPerView: likesPerView ?? this.likesPerView,
      commentsPerView: commentsPerView ?? this.commentsPerView,
      sharesPerView: sharesPerView ?? this.sharesPerView,
      averageViewDuration: averageViewDuration ?? this.averageViewDuration,
      retentionRate: retentionRate ?? this.retentionRate,
      revenue: revenue ?? this.revenue,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      status: status ?? this.status,
      privacyStatus: privacyStatus ?? this.privacyStatus,
      category: category ?? this.category,
      tags: tags ?? this.tags,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'videoId': videoId,
      'title': title,
      'channelId': channelId,
      'channelName': channelName,
      'thumbnailUrl': thumbnailUrl,
      'videoUrl': videoUrl,
      'duration': duration.inSeconds,
      'views': views,
      'likes': likes,
      'dislikes': dislikes,
      'comments': comments,
      'shares': shares,
      'subscribersGained': subscribersGained,
      'subscribersLost': subscribersLost,
      'engagementRate': engagementRate,
      'averageWatchTime': averageWatchTime,
      'watchTimeMinutes': watchTimeMinutes,
      'impressions': impressions,
      'impressionClickThroughRate': impressionClickThroughRate,
      'likesPerView': likesPerView,
      'commentsPerView': commentsPerView,
      'sharesPerView': sharesPerView,
      'averageViewDuration': averageViewDuration,
      'retentionRate': retentionRate,
      'revenue': revenue.map((x) => x.toMap()).toList(),
      'createdAt': createdAt.millisecondsSinceEpoch,
      'updatedAt': updatedAt.millisecondsSinceEpoch,
      'status': status,
      'privacyStatus': privacyStatus,
      'category': category,
      'tags': tags,
    };
  }

  factory VideoAnalytics.fromMap(Map<String, dynamic> map) {
    return VideoAnalytics(
      id: map['id'] ?? '',
      videoId: map['videoId'] ?? '',
      title: map['title'] ?? '',
      channelId: map['channelId'] ?? '',
      channelName: map['channelName'] ?? '',
      thumbnailUrl: map['thumbnailUrl'] ?? '',
      videoUrl: map['videoUrl'] ?? '',
      duration: Duration(seconds: map['duration']?.toInt() ?? 0),
      views: map['views']?.toInt() ?? 0,
      likes: map['likes']?.toInt() ?? 0,
      dislikes: map['dislikes']?.toInt() ?? 0,
      comments: map['comments']?.toInt() ?? 0,
      shares: map['shares']?.toInt() ?? 0,
      subscribersGained: map['subscribersGained']?.toInt() ?? 0,
      subscribersLost: map['subscribersLost']?.toInt() ?? 0,
      engagementRate: map['engagementRate']?.toDouble() ?? 0.0,
      averageWatchTime: map['averageWatchTime']?.toDouble() ?? 0.0,
      watchTimeMinutes: map['watchTimeMinutes']?.toInt() ?? 0,
      impressions: map['impressions']?.toInt() ?? 0,
      impressionClickThroughRate:
          map['impressionClickThroughRate']?.toDouble() ?? 0.0,
      likesPerView: map['likesPerView']?.toInt() ?? 0,
      commentsPerView: map['commentsPerView']?.toInt() ?? 0,
      sharesPerView: map['sharesPerView']?.toInt() ?? 0,
      averageViewDuration: map['averageViewDuration']?.toInt() ?? 0,
      retentionRate: map['retentionRate']?.toInt() ?? 0,
      revenue: List<VideoRevenue>.from(
          (map['revenue'] as List?)?.map((x) => VideoRevenue.fromMap(x)) ?? []),
      createdAt: DateTime.fromMillisecondsSinceEpoch(map['createdAt']),
      updatedAt: DateTime.fromMillisecondsSinceEpoch(map['updatedAt']),
      status: map['status'] ?? 'published',
      privacyStatus: map['privacyStatus'] ?? 'public',
      category: map['category'] ?? '',
      tags: List<String>.from(map['tags'] ?? []),
    );
  }

  @override
  String toString() {
    return 'VideoAnalytics(id: $id, title: $title, views: $views, likes: $likes, engagementRate: $engagementRate)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is VideoAnalytics &&
        other.id == id &&
        other.title == title &&
        other.views == views &&
        other.likes == likes &&
        other.engagementRate == engagementRate;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        title.hashCode ^
        views.hashCode ^
        likes.hashCode ^
        engagementRate.hashCode;
  }
}

class VideoRevenue {
  final String id;
  final String videoId;
  final DateTime date;
  final double adRevenue;
  final double merchandiseRevenue;
  final double subscriptionRevenue;
  final double superChatRevenue;
  final double totalRevenue;
  final String currency;

  VideoRevenue({
    required this.id,
    required this.videoId,
    required this.date,
    this.adRevenue = 0.0,
    this.merchandiseRevenue = 0.0,
    this.subscriptionRevenue = 0.0,
    this.superChatRevenue = 0.0,
    this.totalRevenue = 0.0,
    this.currency = 'USD',
  });

  VideoRevenue copyWith({
    String? id,
    String? videoId,
    DateTime? date,
    double? adRevenue,
    double? merchandiseRevenue,
    double? subscriptionRevenue,
    double? superChatRevenue,
    double? totalRevenue,
    String? currency,
  }) {
    return VideoRevenue(
      id: id ?? this.id,
      videoId: videoId ?? this.videoId,
      date: date ?? this.date,
      adRevenue: adRevenue ?? this.adRevenue,
      merchandiseRevenue: merchandiseRevenue ?? this.merchandiseRevenue,
      subscriptionRevenue: subscriptionRevenue ?? this.subscriptionRevenue,
      superChatRevenue: superChatRevenue ?? this.superChatRevenue,
      totalRevenue: totalRevenue ?? this.totalRevenue,
      currency: currency ?? this.currency,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'videoId': videoId,
      'date': date.millisecondsSinceEpoch,
      'adRevenue': adRevenue,
      'merchandiseRevenue': merchandiseRevenue,
      'subscriptionRevenue': subscriptionRevenue,
      'superChatRevenue': superChatRevenue,
      'totalRevenue': totalRevenue,
      'currency': currency,
    };
  }

  factory VideoRevenue.fromMap(Map<String, dynamic> map) {
    return VideoRevenue(
      id: map['id'] ?? '',
      videoId: map['videoId'] ?? '',
      date: DateTime.fromMillisecondsSinceEpoch(map['date']),
      adRevenue: map['adRevenue']?.toDouble() ?? 0.0,
      merchandiseRevenue: map['merchandiseRevenue']?.toDouble() ?? 0.0,
      subscriptionRevenue: map['subscriptionRevenue']?.toDouble() ?? 0.0,
      superChatRevenue: map['superChatRevenue']?.toDouble() ?? 0.0,
      totalRevenue: map['totalRevenue']?.toDouble() ?? 0.0,
      currency: map['currency'] ?? 'USD',
    );
  }

  @override
  String toString() {
    return 'VideoRevenue(id: $id, date: $date, totalRevenue: $totalRevenue)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is VideoRevenue &&
        other.id == id &&
        other.date == date &&
        other.totalRevenue == totalRevenue;
  }

  @override
  int get hashCode {
    return id.hashCode ^ date.hashCode ^ totalRevenue.hashCode;
  }
}
