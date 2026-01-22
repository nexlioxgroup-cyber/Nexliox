// Questora Data Models
// Models for Questions, Answers, Users, Topics, etc.

class QuestoraUser {
  final String id;
  final String name;
  final String username;
  final String bio;
  final String avatarUrl;
  final int followersCount;
  final int followingCount;
  final int questionsCount;
  final int answersCount;
  final bool isFollowing;
  final bool isVerified;

  QuestoraUser({
    required this.id,
    required this.name,
    required this.username,
    required this.bio,
    required this.avatarUrl,
    required this.followersCount,
    required this.followingCount,
    required this.questionsCount,
    required this.answersCount,
    required this.isFollowing,
    required this.isVerified,
  });

  QuestoraUser copyWith({
    String? id,
    String? name,
    String? username,
    String? bio,
    String? avatarUrl,
    int? followersCount,
    int? followingCount,
    int? questionsCount,
    int? answersCount,
    bool? isFollowing,
    bool? isVerified,
  }) {
    return QuestoraUser(
      id: id ?? this.id,
      name: name ?? this.name,
      username: username ?? this.username,
      bio: bio ?? this.bio,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      followersCount: followersCount ?? this.followersCount,
      followingCount: followingCount ?? this.followingCount,
      questionsCount: questionsCount ?? this.questionsCount,
      answersCount: answersCount ?? this.answersCount,
      isFollowing: isFollowing ?? this.isFollowing,
      isVerified: isVerified ?? this.isVerified,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'username': username,
      'bio': bio,
      'avatarUrl': avatarUrl,
      'followersCount': followersCount,
      'followingCount': followingCount,
      'questionsCount': questionsCount,
      'answersCount': answersCount,
      'isFollowing': isFollowing,
      'isVerified': isVerified,
    };
  }

  factory QuestoraUser.fromJson(Map<String, dynamic> json) {
    return QuestoraUser(
      id: json['id'],
      name: json['name'],
      username: json['username'],
      bio: json['bio'],
      avatarUrl: json['avatarUrl'],
      followersCount: json['followersCount'],
      followingCount: json['followingCount'],
      questionsCount: json['questionsCount'],
      answersCount: json['answersCount'],
      isFollowing: json['isFollowing'],
      isVerified: json['isVerified'],
    );
  }
}

class QuestoraQuestion {
  final String id;
  final String title;
  final String content;
  final QuestoraUser author;
  final List<String> topics;
  final List<QuestoraAnswer> answers;
  final int upvotes;
  final int downvotes;
  final int commentsCount;
  final DateTime createdAt;
  final DateTime updatedAt;
  final bool isBookmarked;
  final bool isFollowed;
  final String? imageUrl;

  QuestoraQuestion({
    required this.id,
    required this.title,
    required this.content,
    required this.author,
    required this.topics,
    required this.answers,
    required this.upvotes,
    required this.downvotes,
    required this.commentsCount,
    required this.createdAt,
    required this.updatedAt,
    required this.isBookmarked,
    required this.isFollowed,
    this.imageUrl,
  });

  QuestoraQuestion copyWith({
    String? id,
    String? title,
    String? content,
    QuestoraUser? author,
    List<String>? topics,
    List<QuestoraAnswer>? answers,
    int? upvotes,
    int? downvotes,
    int? commentsCount,
    DateTime? createdAt,
    DateTime? updatedAt,
    bool? isBookmarked,
    bool? isFollowed,
    String? imageUrl,
  }) {
    return QuestoraQuestion(
      id: id ?? this.id,
      title: title ?? this.title,
      content: content ?? this.content,
      author: author ?? this.author,
      topics: topics ?? this.topics,
      answers: answers ?? this.answers,
      upvotes: upvotes ?? this.upvotes,
      downvotes: downvotes ?? this.downvotes,
      commentsCount: commentsCount ?? this.commentsCount,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      isBookmarked: isBookmarked ?? this.isBookmarked,
      isFollowed: isFollowed ?? this.isFollowed,
      imageUrl: imageUrl ?? this.imageUrl,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'content': content,
      'author': author.toJson(),
      'topics': topics,
      'answers': answers.map((answer) => answer.toJson()).toList(),
      'upvotes': upvotes,
      'downvotes': downvotes,
      'commentsCount': commentsCount,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      'isBookmarked': isBookmarked,
      'isFollowed': isFollowed,
      'imageUrl': imageUrl,
    };
  }

  factory QuestoraQuestion.fromJson(Map<String, dynamic> json) {
    return QuestoraQuestion(
      id: json['id'],
      title: json['title'],
      content: json['content'],
      author: QuestoraUser.fromJson(json['author']),
      topics: List<String>.from(json['topics']),
      answers: List<QuestoraAnswer>.from(
          json['answers'].map((answer) => QuestoraAnswer.fromJson(answer))),
      upvotes: json['upvotes'],
      downvotes: json['downvotes'],
      commentsCount: json['commentsCount'],
      createdAt: DateTime.parse(json['createdAt']),
      updatedAt: DateTime.parse(json['updatedAt']),
      isBookmarked: json['isBookmarked'],
      isFollowed: json['isFollowed'],
      imageUrl: json['imageUrl'],
    );
  }
}

class QuestoraAnswer {
  final String id;
  final String content;
  final QuestoraUser author;
  final int upvotes;
  final int downvotes;
  final int commentsCount;
  final bool isUpvoted;
  final bool isDownvoted;
  final bool isBookmarked;
  final DateTime createdAt;
  final DateTime updatedAt;
  final String? imageUrl;

  QuestoraAnswer({
    required this.id,
    required this.content,
    required this.author,
    required this.upvotes,
    required this.downvotes,
    required this.commentsCount,
    required this.isUpvoted,
    required this.isDownvoted,
    required this.isBookmarked,
    required this.createdAt,
    required this.updatedAt,
    this.imageUrl,
  });

  QuestoraAnswer copyWith({
    String? id,
    String? content,
    QuestoraUser? author,
    int? upvotes,
    int? downvotes,
    int? commentsCount,
    bool? isUpvoted,
    bool? isDownvoted,
    bool? isBookmarked,
    DateTime? createdAt,
    DateTime? updatedAt,
    String? imageUrl,
  }) {
    return QuestoraAnswer(
      id: id ?? this.id,
      content: content ?? this.content,
      author: author ?? this.author,
      upvotes: upvotes ?? this.upvotes,
      downvotes: downvotes ?? this.downvotes,
      commentsCount: commentsCount ?? this.commentsCount,
      isUpvoted: isUpvoted ?? this.isUpvoted,
      isDownvoted: isDownvoted ?? this.isDownvoted,
      isBookmarked: isBookmarked ?? this.isBookmarked,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      imageUrl: imageUrl ?? this.imageUrl,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'content': content,
      'author': author.toJson(),
      'upvotes': upvotes,
      'downvotes': downvotes,
      'commentsCount': commentsCount,
      'isUpvoted': isUpvoted,
      'isDownvoted': isDownvoted,
      'isBookmarked': isBookmarked,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      'imageUrl': imageUrl,
    };
  }

  factory QuestoraAnswer.fromJson(Map<String, dynamic> json) {
    return QuestoraAnswer(
      id: json['id'],
      content: json['content'],
      author: QuestoraUser.fromJson(json['author']),
      upvotes: json['upvotes'],
      downvotes: json['downvotes'],
      commentsCount: json['commentsCount'],
      isUpvoted: json['isUpvoted'],
      isDownvoted: json['isDownvoted'],
      isBookmarked: json['isBookmarked'],
      createdAt: DateTime.parse(json['createdAt']),
      updatedAt: DateTime.parse(json['updatedAt']),
      imageUrl: json['imageUrl'],
    );
  }
}

class QuestoraTopic {
  final String id;
  final String name;
  final String description;
  final String imageUrl;
  final int followersCount;
  final int questionsCount;
  final bool isFollowed;

  QuestoraTopic({
    required this.id,
    required this.name,
    required this.description,
    required this.imageUrl,
    required this.followersCount,
    required this.questionsCount,
    required this.isFollowed,
  });

  QuestoraTopic copyWith({
    String? id,
    String? name,
    String? description,
    String? imageUrl,
    int? followersCount,
    int? questionsCount,
    bool? isFollowed,
  }) {
    return QuestoraTopic(
      id: id ?? this.id,
      name: name ?? this.name,
      description: description ?? this.description,
      imageUrl: imageUrl ?? this.imageUrl,
      followersCount: followersCount ?? this.followersCount,
      questionsCount: questionsCount ?? this.questionsCount,
      isFollowed: isFollowed ?? this.isFollowed,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'imageUrl': imageUrl,
      'followersCount': followersCount,
      'questionsCount': questionsCount,
      'isFollowed': isFollowed,
    };
  }

  factory QuestoraTopic.fromJson(Map<String, dynamic> json) {
    return QuestoraTopic(
      id: json['id'],
      name: json['name'],
      description: json['description'],
      imageUrl: json['imageUrl'],
      followersCount: json['followersCount'],
      questionsCount: json['questionsCount'],
      isFollowed: json['isFollowed'],
    );
  }
}

class QuestoraNotification {
  final String id;
  final String type;
  final String title;
  final String content;
  final String? imageUrl;
  final DateTime createdAt;
  final bool isRead;

  QuestoraNotification({
    required this.id,
    required this.type,
    required this.title,
    required this.content,
    this.imageUrl,
    required this.createdAt,
    required this.isRead,
  });

  QuestoraNotification copyWith({
    String? id,
    String? type,
    String? title,
    String? content,
    String? imageUrl,
    DateTime? createdAt,
    bool? isRead,
  }) {
    return QuestoraNotification(
      id: id ?? this.id,
      type: type ?? this.type,
      title: title ?? this.title,
      content: content ?? this.content,
      imageUrl: imageUrl ?? this.imageUrl,
      createdAt: createdAt ?? this.createdAt,
      isRead: isRead ?? this.isRead,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'type': type,
      'title': title,
      'content': content,
      'imageUrl': imageUrl,
      'createdAt': createdAt.toIso8601String(),
      'isRead': isRead,
    };
  }

  factory QuestoraNotification.fromJson(Map<String, dynamic> json) {
    return QuestoraNotification(
      id: json['id'],
      type: json['type'],
      title: json['title'],
      content: json['content'],
      imageUrl: json['imageUrl'],
      createdAt: DateTime.parse(json['createdAt']),
      isRead: json['isRead'],
    );
  }
}
