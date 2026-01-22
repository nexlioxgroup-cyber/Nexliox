import 'dart:convert';

class Message {
  final String id;
  final String senderId;
  final String senderName;
  final String receiverId;
  final String receiverName;
  final String content;
  final String? imageUrl;
  final String? videoUrl;
  final String? audioUrl;
  final bool isRead;
  final bool isDelivered;
  final bool isMedia;
  final String createdAt;
  final String updatedAt;
  final String? parentId; // For message threads
  final bool isDeleted;

  Message({
    required this.id,
    required this.senderId,
    required this.senderName,
    required this.receiverId,
    required this.receiverName,
    required this.content,
    this.imageUrl,
    this.videoUrl,
    this.audioUrl,
    required this.isRead,
    required this.isDelivered,
    required this.isMedia,
    required this.createdAt,
    required this.updatedAt,
    this.parentId,
    required this.isDeleted,
  });

  Message copyWith({
    String? id,
    String? senderId,
    String? senderName,
    String? receiverId,
    String? receiverName,
    String? content,
    String? imageUrl,
    String? videoUrl,
    String? audioUrl,
    bool? isRead,
    bool? isDelivered,
    bool? isMedia,
    String? createdAt,
    String? updatedAt,
    String? parentId,
    bool? isDeleted,
  }) {
    return Message(
      id: id ?? this.id,
      senderId: senderId ?? this.senderId,
      senderName: senderName ?? this.senderName,
      receiverId: receiverId ?? this.receiverId,
      receiverName: receiverName ?? this.receiverName,
      content: content ?? this.content,
      imageUrl: imageUrl ?? this.imageUrl,
      videoUrl: videoUrl ?? this.videoUrl,
      audioUrl: audioUrl ?? this.audioUrl,
      isRead: isRead ?? this.isRead,
      isDelivered: isDelivered ?? this.isDelivered,
      isMedia: isMedia ?? this.isMedia,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
      parentId: parentId ?? this.parentId,
      isDeleted: isDeleted ?? this.isDeleted,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'senderId': senderId,
      'senderName': senderName,
      'receiverId': receiverId,
      'receiverName': receiverName,
      'content': content,
      'imageUrl': imageUrl,
      'videoUrl': videoUrl,
      'audioUrl': audioUrl,
      'isRead': isRead,
      'isDelivered': isDelivered,
      'isMedia': isMedia,
      'createdAt': createdAt,
      'updatedAt': updatedAt,
      'parentId': parentId,
      'isDeleted': isDeleted,
    };
  }

  factory Message.fromJson(Map<String, dynamic> json) {
    return Message(
      id: json['id'] ?? '',
      senderId: json['senderId'] ?? '',
      senderName: json['senderName'] ?? '',
      receiverId: json['receiverId'] ?? '',
      receiverName: json['receiverName'] ?? '',
      content: json['content'] ?? '',
      imageUrl: json['imageUrl'],
      videoUrl: json['videoUrl'],
      audioUrl: json['audioUrl'],
      isRead: json['isRead'] ?? false,
      isDelivered: json['isDelivered'] ?? false,
      isMedia: json['isMedia'] ?? false,
      createdAt: json['createdAt'] ?? '',
      updatedAt: json['updatedAt'] ?? '',
      parentId: json['parentId'],
      isDeleted: json['isDeleted'] ?? false,
    );
  }

  String toJsonString() {
    return jsonEncode(toJson());
  }

  factory Message.fromJsonString(String jsonString) {
    return Message.fromJson(jsonDecode(jsonString));
  }
}
