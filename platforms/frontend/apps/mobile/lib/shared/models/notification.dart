import 'dart:convert';

class Notification {
  final String id;
  final String userId;
  final String title;
  final String body;
  final String
      type; // 'like', 'comment', 'follow', 'message', 'mention', 'system', etc.
  final String? actionUrl;
  final String? senderId;
  final String? senderName;
  final String? senderAvatar;
  final String? targetId; // ID of the target item (post, comment, etc.)
  final String? targetType; // 'post', 'comment', 'user', etc.
  final bool isRead;
  final bool isArchived;
  final String createdAt;
  final String updatedAt;
  final Map<String, dynamic>? additionalData;

  Notification({
    required this.id,
    required this.userId,
    required this.title,
    required this.body,
    required this.type,
    this.actionUrl,
    this.senderId,
    this.senderName,
    this.senderAvatar,
    this.targetId,
    this.targetType,
    required this.isRead,
    required this.isArchived,
    required this.createdAt,
    required this.updatedAt,
    this.additionalData,
  });

  Notification copyWith({
    String? id,
    String? userId,
    String? title,
    String? body,
    String? type,
    String? actionUrl,
    String? senderId,
    String? senderName,
    String? senderAvatar,
    String? targetId,
    String? targetType,
    bool? isRead,
    bool? isArchived,
    String? createdAt,
    String? updatedAt,
    Map<String, dynamic>? additionalData,
  }) {
    return Notification(
      id: id ?? this.id,
      userId: userId ?? this.userId,
      title: title ?? this.title,
      body: body ?? this.body,
      type: type ?? this.type,
      actionUrl: actionUrl ?? this.actionUrl,
      senderId: senderId ?? this.senderId,
      senderName: senderName ?? this.senderName,
      senderAvatar: senderAvatar ?? this.senderAvatar,
      targetId: targetId ?? this.targetId,
      targetType: targetType ?? this.targetType,
      isRead: isRead ?? this.isRead,
      isArchived: isArchived ?? this.isArchived,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      additionalData: additionalData ?? this.additionalData,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'userId': userId,
      'title': title,
      'body': body,
      'type': type,
      'actionUrl': actionUrl,
      'senderId': senderId,
      'senderName': senderName,
      'senderAvatar': senderAvatar,
      'targetId': targetId,
      'targetType': targetType,
      'isRead': isRead,
      'isArchived': isArchived,
      'createdAt': createdAt,
      'updatedAt': updatedAt,
      'additionalData': additionalData,
    };
  }

  factory Notification.fromJson(Map<String, dynamic> json) {
    return Notification(
      id: json['id'] ?? '',
      userId: json['userId'] ?? '',
      title: json['title'] ?? '',
      body: json['body'] ?? '',
      type: json['type'] ?? '',
      actionUrl: json['actionUrl'],
      senderId: json['senderId'],
      senderName: json['senderName'],
      senderAvatar: json['senderAvatar'],
      targetId: json['targetId'],
      targetType: json['targetType'],
      isRead: json['isRead'] ?? false,
      isArchived: json['isArchived'] ?? false,
      createdAt: json['createdAt'] ?? '',
      updatedAt: json['updatedAt'] ?? '',
      additionalData: json['additionalData']?.cast<String, dynamic>(),
    );
  }

  String toJsonString() {
    return jsonEncode(toJson());
  }

  factory Notification.fromJsonString(String jsonString) {
    return Notification.fromJson(jsonDecode(jsonString));
  }
}
