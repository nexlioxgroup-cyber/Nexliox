// ProLink Models
// Data models for ProLink mini app

class User {
  final String id;
  final String firstName;
  final String lastName;
  final String headline;
  final String location;
  final String avatarUrl;
  final String bannerUrl;
  final int connectionCount;
  final String currentPosition;
  final bool isConnection;
  final bool isFollowed;

  User({
    required this.id,
    required this.firstName,
    required this.lastName,
    required this.headline,
    required this.location,
    required this.avatarUrl,
    required this.bannerUrl,
    required this.connectionCount,
    required this.currentPosition,
    required this.isConnection,
    required this.isFollowed,
  });

  User copyWith({
    String? id,
    String? firstName,
    String? lastName,
    String? headline,
    String? location,
    String? avatarUrl,
    String? bannerUrl,
    int? connectionCount,
    String? currentPosition,
    bool? isConnection,
    bool? isFollowed,
  }) {
    return User(
      id: id ?? this.id,
      firstName: firstName ?? this.firstName,
      lastName: lastName ?? this.lastName,
      headline: headline ?? this.headline,
      location: location ?? this.location,
      avatarUrl: avatarUrl ?? this.avatarUrl,
      bannerUrl: bannerUrl ?? this.bannerUrl,
      connectionCount: connectionCount ?? this.connectionCount,
      currentPosition: currentPosition ?? this.currentPosition,
      isConnection: isConnection ?? this.isConnection,
      isFollowed: isFollowed ?? this.isFollowed,
    );
  }

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] ?? '',
      firstName: json['firstName'] ?? '',
      lastName: json['lastName'] ?? '',
      headline: json['headline'] ?? '',
      location: json['location'] ?? '',
      avatarUrl: json['avatarUrl'] ?? '',
      bannerUrl: json['bannerUrl'] ?? '',
      connectionCount: json['connectionCount'] ?? 0,
      currentPosition: json['currentPosition'] ?? '',
      isConnection: json['isConnection'] ?? false,
      isFollowed: json['isFollowed'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'firstName': firstName,
      'lastName': lastName,
      'headline': headline,
      'location': location,
      'avatarUrl': avatarUrl,
      'bannerUrl': bannerUrl,
      'connectionCount': connectionCount,
      'currentPosition': currentPosition,
      'isConnection': isConnection,
      'isFollowed': isFollowed,
    };
  }

  @override
  String toString() {
    return 'User(id: $id, name: $firstName $lastName, headline: $headline)';
  }
}

class Post {
  final String id;
  final String authorId;
  final String authorName;
  final String authorAvatar;
  final String content;
  final String timestamp;
  final int likes;
  final int comments;
  final int shares;
  final bool isLiked;
  final bool isShared;
  final String? imageUrl;

  Post({
    required this.id,
    required this.authorId,
    required this.authorName,
    required this.authorAvatar,
    required this.content,
    required this.timestamp,
    required this.likes,
    required this.comments,
    required this.shares,
    required this.isLiked,
    required this.isShared,
    this.imageUrl,
  });

  Post copyWith({
    String? id,
    String? authorId,
    String? authorName,
    String? authorAvatar,
    String? content,
    String? timestamp,
    int? likes,
    int? comments,
    int? shares,
    bool? isLiked,
    bool? isShared,
    String? imageUrl,
  }) {
    return Post(
      id: id ?? this.id,
      authorId: authorId ?? this.authorId,
      authorName: authorName ?? this.authorName,
      authorAvatar: authorAvatar ?? this.authorAvatar,
      content: content ?? this.content,
      timestamp: timestamp ?? this.timestamp,
      likes: likes ?? this.likes,
      comments: comments ?? this.comments,
      shares: shares ?? this.shares,
      isLiked: isLiked ?? this.isLiked,
      isShared: isShared ?? this.isShared,
      imageUrl: imageUrl ?? this.imageUrl,
    );
  }

  factory Post.fromJson(Map<String, dynamic> json) {
    return Post(
      id: json['id'] ?? '',
      authorId: json['authorId'] ?? '',
      authorName: json['authorName'] ?? '',
      authorAvatar: json['authorAvatar'] ?? '',
      content: json['content'] ?? '',
      timestamp: json['timestamp'] ?? '',
      likes: json['likes'] ?? 0,
      comments: json['comments'] ?? 0,
      shares: json['shares'] ?? 0,
      isLiked: json['isLiked'] ?? false,
      isShared: json['isShared'] ?? false,
      imageUrl: json['imageUrl'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'authorId': authorId,
      'authorName': authorName,
      'authorAvatar': authorAvatar,
      'content': content,
      'timestamp': timestamp,
      'likes': likes,
      'comments': comments,
      'shares': shares,
      'isLiked': isLiked,
      'isShared': isShared,
      'imageUrl': imageUrl,
    };
  }

  @override
  String toString() {
    return 'Post(id: $id, author: $authorName, likes: $likes)';
  }
}

class Job {
  final String id;
  final String title;
  final String company;
  final String location;
  final String type; // Full-time, Part-time, Contract, etc.
  final String level; // Entry, Mid, Senior, etc.
  final String description;
  final String postedDate;
  final bool isSaved;
  final bool isApplied;

  Job({
    required this.id,
    required this.title,
    required this.company,
    required this.location,
    required this.type,
    required this.level,
    required this.description,
    required this.postedDate,
    required this.isSaved,
    required this.isApplied,
  });

  Job copyWith({
    String? id,
    String? title,
    String? company,
    String? location,
    String? type,
    String? level,
    String? description,
    String? postedDate,
    bool? isSaved,
    bool? isApplied,
  }) {
    return Job(
      id: id ?? this.id,
      title: title ?? this.title,
      company: company ?? this.company,
      location: location ?? this.location,
      type: type ?? this.type,
      level: level ?? this.level,
      description: description ?? this.description,
      postedDate: postedDate ?? this.postedDate,
      isSaved: isSaved ?? this.isSaved,
      isApplied: isApplied ?? this.isApplied,
    );
  }

  factory Job.fromJson(Map<String, dynamic> json) {
    return Job(
      id: json['id'] ?? '',
      title: json['title'] ?? '',
      company: json['company'] ?? '',
      location: json['location'] ?? '',
      type: json['type'] ?? '',
      level: json['level'] ?? '',
      description: json['description'] ?? '',
      postedDate: json['postedDate'] ?? '',
      isSaved: json['isSaved'] ?? false,
      isApplied: json['isApplied'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'company': company,
      'location': location,
      'type': type,
      'level': level,
      'description': description,
      'postedDate': postedDate,
      'isSaved': isSaved,
      'isApplied': isApplied,
    };
  }

  @override
  String toString() {
    return 'Job(id: $id, title: $title, company: $company)';
  }
}

class Company {
  final String id;
  final String name;
  final String industry;
  final String type; // Public, Private, etc.
  final int employeeCount;
  final String location;
  final String description;
  final String logoUrl;
  final String bannerUrl;
  final bool isFollowed;

  Company({
    required this.id,
    required this.name,
    required this.industry,
    required this.type,
    required this.employeeCount,
    required this.location,
    required this.description,
    required this.logoUrl,
    required this.bannerUrl,
    required this.isFollowed,
  });

  Company copyWith({
    String? id,
    String? name,
    String? industry,
    String? type,
    int? employeeCount,
    String? location,
    String? description,
    String? logoUrl,
    String? bannerUrl,
    bool? isFollowed,
  }) {
    return Company(
      id: id ?? this.id,
      name: name ?? this.name,
      industry: industry ?? this.industry,
      type: type ?? this.type,
      employeeCount: employeeCount ?? this.employeeCount,
      location: location ?? this.location,
      description: description ?? this.description,
      logoUrl: logoUrl ?? this.logoUrl,
      bannerUrl: bannerUrl ?? this.bannerUrl,
      isFollowed: isFollowed ?? this.isFollowed,
    );
  }

  factory Company.fromJson(Map<String, dynamic> json) {
    return Company(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      industry: json['industry'] ?? '',
      type: json['type'] ?? '',
      employeeCount: json['employeeCount'] ?? 0,
      location: json['location'] ?? '',
      description: json['description'] ?? '',
      logoUrl: json['logoUrl'] ?? '',
      bannerUrl: json['bannerUrl'] ?? '',
      isFollowed: json['isFollowed'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'industry': industry,
      'type': type,
      'employeeCount': employeeCount,
      'location': location,
      'description': description,
      'logoUrl': logoUrl,
      'bannerUrl': bannerUrl,
      'isFollowed': isFollowed,
    };
  }

  @override
  String toString() {
    return 'Company(id: $id, name: $name, industry: $industry)';
  }
}

class Article {
  final String id;
  final String title;
  final String author;
  final String authorAvatar;
  final String content;
  final String publishDate;
  final String category;
  final int readTime; // in minutes
  final int likes;
  final int comments;
  final bool isLiked;
  final String? imageUrl;

  Article({
    required this.id,
    required this.title,
    required this.author,
    required this.authorAvatar,
    required this.content,
    required this.publishDate,
    required this.category,
    required this.readTime,
    required this.likes,
    required this.comments,
    required this.isLiked,
    this.imageUrl,
  });

  Article copyWith({
    String? id,
    String? title,
    String? author,
    String? authorAvatar,
    String? content,
    String? publishDate,
    String? category,
    int? readTime,
    int? likes,
    int? comments,
    bool? isLiked,
    String? imageUrl,
  }) {
    return Article(
      id: id ?? this.id,
      title: title ?? this.title,
      author: author ?? this.author,
      authorAvatar: authorAvatar ?? this.authorAvatar,
      content: content ?? this.content,
      publishDate: publishDate ?? this.publishDate,
      category: category ?? this.category,
      readTime: readTime ?? this.readTime,
      likes: likes ?? this.likes,
      comments: comments ?? this.comments,
      isLiked: isLiked ?? this.isLiked,
      imageUrl: imageUrl ?? this.imageUrl,
    );
  }

  factory Article.fromJson(Map<String, dynamic> json) {
    return Article(
      id: json['id'] ?? '',
      title: json['title'] ?? '',
      author: json['author'] ?? '',
      authorAvatar: json['authorAvatar'] ?? '',
      content: json['content'] ?? '',
      publishDate: json['publishDate'] ?? '',
      category: json['category'] ?? '',
      readTime: json['readTime'] ?? 0,
      likes: json['likes'] ?? 0,
      comments: json['comments'] ?? 0,
      isLiked: json['isLiked'] ?? false,
      imageUrl: json['imageUrl'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'author': author,
      'authorAvatar': authorAvatar,
      'content': content,
      'publishDate': publishDate,
      'category': category,
      'readTime': readTime,
      'likes': likes,
      'comments': comments,
      'isLiked': isLiked,
      'imageUrl': imageUrl,
    };
  }

  @override
  String toString() {
    return 'Article(id: $id, title: $title, author: $author)';
  }
}
