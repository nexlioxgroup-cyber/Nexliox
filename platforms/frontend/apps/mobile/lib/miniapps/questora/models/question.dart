class Question {
  final String id;
  final String userId;
  final String userName;
  final String userHandle;
  final String? userAvatar;
  final String title;
  final String content;
  final List<String> topics;
  final List<String> tags;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final int views;
  final int upvotes;
  final int downvotes;
  final int answers;
  final int followers;
  final bool isUpvoted;
  final bool isDownvoted;
  final bool isFollowed;
  final bool isBookmarked;
  final String status; // open, closed, answered, etc.
  final String? bountyAmount;
  final DateTime? bountyExpiresAt;
  final String? bestAnswerId;
  final bool isVerified;
  final bool isAnonymous;
  final String? location;
  final List<String> relatedQuestions;

  Question({
    required this.id,
    required this.userId,
    required this.userName,
    required this.userHandle,
    this.userAvatar,
    required this.title,
    required this.content,
    this.topics = const [],
    this.tags = const [],
    required this.createdAt,
    this.updatedAt,
    this.views = 0,
    this.upvotes = 0,
    this.downvotes = 0,
    this.answers = 0,
    this.followers = 0,
    this.isUpvoted = false,
    this.isDownvoted = false,
    this.isFollowed = false,
    this.isBookmarked = false,
    this.status = 'open',
    this.bountyAmount,
    this.bountyExpiresAt,
    this.bestAnswerId,
    this.isVerified = false,
    this.isAnonymous = false,
    this.location,
    this.relatedQuestions = const [],
  });

  Question copyWith({
    String? id,
    String? userId,
    String? userName,
    String? userHandle,
    String? userAvatar,
    String? title,
    String? content,
    List<String>? topics,
    List<String>? tags,
    DateTime? createdAt,
    DateTime? updatedAt,
    int? views,
    int? upvotes,
    int? downvotes,
    int? answers,
    int? followers,
    bool? isUpvoted,
    bool? isDownvoted,
    bool? isFollowed,
    bool? isBookmarked,
    String? status,
    String? bountyAmount,
    DateTime? bountyExpiresAt,
    String? bestAnswerId,
    bool? isVerified,
    bool? isAnonymous,
    String? location,
    List<String>? relatedQuestions,
  }) {
    return Question(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      userName: userName ?? this.userName,
      userHandle: userHandle ?? this.userHandle,
      userAvatar: userAvatar ?? this.userAvatar,
      title: title ?? this.title,
      content: content ?? this.content,
      topics: topics ?? this.topics,
      tags: tags ?? this.tags,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      views: views ?? this.views,
      upvotes: upvotes ?? this.upvotes,
      downvotes: downvotes ?? this.downvotes,
      answers: answers ?? this.answers,
      followers: followers ?? this.followers,
      isUpvoted: isUpvoted ?? this.isUpvoted,
      isDownvoted: isDownvoted ?? this.isDownvoted,
      isFollowed: isFollowed ?? this.isFollowed,
      isBookmarked: isBookmarked ?? this.isBookmarked,
      status: status ?? this.status,
      bountyAmount: bountyAmount ?? this.bountyAmount,
      bountyExpiresAt: bountyExpiresAt ?? this.bountyExpiresAt,
      bestAnswerId: bestAnswerId ?? this.bestAnswerId,
      isVerified: isVerified ?? this.isVerified,
      isAnonymous: isAnonymous ?? this.isAnonymous,
      location: location ?? this.location,
      relatedQuestions: relatedQuestions ?? this.relatedQuestions,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'userId': userId,
      'userName': userName,
      'userHandle': userHandle,
      'userAvatar': userAvatar,
      'title': title,
      'content': content,
      'topics': topics,
      'tags': tags,
      'createdAt': createdAt.millisecondsSinceEpoch,
      'updatedAt': updatedAt?.millisecondsSinceEpoch,
      'views': views,
      'upvotes': upvotes,
      'downvotes': downvotes,
      'answers': answers,
      'followers': followers,
      'isUpvoted': isUpvoted,
      'isDownvoted': isDownvoted,
      'isFollowed': isFollowed,
      'isBookmarked': isBookmarked,
      'status': status,
      'bountyAmount': bountyAmount,
      'bountyExpiresAt': bountyExpiresAt?.millisecondsSinceEpoch,
      'bestAnswerId': bestAnswerId,
      'isVerified': isVerified,
      'isAnonymous': isAnonymous,
      'location': location,
      'relatedQuestions': relatedQuestions,
    };
  }

  factory Question.fromMap(Map<String, dynamic> map) {
    return Question(
      id: map['id'] ?? '',
      userId: map['userId'] ?? '',
      userName: map['userName'] ?? '',
      userHandle: map['userHandle'] ?? '',
      userAvatar: map['userAvatar'],
      title: map['title'] ?? '',
      content: map['content'] ?? '',
      topics: List<String>.from(map['topics'] ?? []),
      tags: List<String>.from(map['tags'] ?? []),
      createdAt: DateTime.fromMillisecondsSinceEpoch(map['createdAt']),
      updatedAt: map['updatedAt'] != null
          ? DateTime.fromMillisecondsSinceEpoch(map['updatedAt'])
          : null,
      views: map['views']?.toInt() ?? 0,
      upvotes: map['upvotes']?.toInt() ?? 0,
      downvotes: map['downvotes']?.toInt() ?? 0,
      answers: map['answers']?.toInt() ?? 0,
      followers: map['followers']?.toInt() ?? 0,
      isUpvoted: map['isUpvoted'] ?? false,
      isDownvoted: map['isDownvoted'] ?? false,
      isFollowed: map['isFollowed'] ?? false,
      isBookmarked: map['isBookmarked'] ?? false,
      status: map['status'] ?? 'open',
      bountyAmount: map['bountyAmount'],
      bountyExpiresAt: map['bountyExpiresAt'] != null
          ? DateTime.fromMillisecondsSinceEpoch(map['bountyExpiresAt'])
          : null,
      bestAnswerId: map['bestAnswerId'],
      isVerified: map['isVerified'] ?? false,
      isAnonymous: map['isAnonymous'] ?? false,
      location: map['location'],
      relatedQuestions: List<String>.from(map['relatedQuestions'] ?? []),
    );
  }

  @override
  String toString() {
    return 'Question(id: $id, title: $title, userName: $userName, upvotes: $upvotes, answers: $answers)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is Question &&
        other.id == id &&
        other.title == title &&
        other.userName == userName &&
        other.upvotes == upvotes &&
        other.answers == answers;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        title.hashCode ^
        userName.hashCode ^
        upvotes.hashCode ^
        answers.hashCode;
  }
}
