class Message {
  final String id;
  final String senderId;
  final String senderName;
  final String receiverId;
  final String content;
  final MessageType type;
  final DateTime sentAt;
  final DateTime? deliveredAt;
  final DateTime? readAt;
  final bool isDelivered;
  final bool isRead;
  final String? mediaUrl;
  final MessageStatus status;
  final bool isForwarded;
  final String? repliedToMessageId;
  final String? repliedToContent;
  final List<String> mentions;
  final bool isEphemeral;
  final DateTime? expiresAt;

  Message({
    required this.id,
    required this.senderId,
    required this.senderName,
    required this.receiverId,
    required this.content,
    this.type = MessageType.text,
    required this.sentAt,
    this.deliveredAt,
    this.readAt,
    this.isDelivered = false,
    this.isRead = false,
    this.mediaUrl,
    this.status = MessageStatus.sent,
    this.isForwarded = false,
    this.repliedToMessageId,
    this.repliedToContent,
    this.mentions = const [],
    this.isEphemeral = false,
    this.expiresAt,
  });

  Message copyWith({
    String? id,
    String? senderId,
    String? senderName,
    String? receiverId,
    String? content,
    MessageType? type,
    DateTime? sentAt,
    DateTime? deliveredAt,
    DateTime? readAt,
    bool? isDelivered,
    bool? isRead,
    String? mediaUrl,
    MessageStatus? status,
    bool? isForwarded,
    String? repliedToMessageId,
    String? repliedToContent,
    List<String>? mentions,
    bool? isEphemeral,
    DateTime? expiresAt,
  }) {
    return Message(
      id: id ?? this.id,
      senderId: senderId ?? this.senderId,
      senderName: senderName ?? this.senderName,
      receiverId: receiverId ?? this.receiverId,
      content: content ?? this.content,
      type: type ?? this.type,
      sentAt: sentAt ?? this.sentAt,
      deliveredAt: deliveredAt ?? this.deliveredAt,
      readAt: readAt ?? this.readAt,
      isDelivered: isDelivered ?? this.isDelivered,
      isRead: isRead ?? this.isRead,
      mediaUrl: mediaUrl ?? this.mediaUrl,
      status: status ?? this.status,
      isForwarded: isForwarded ?? this.isForwarded,
      repliedToMessageId: repliedToMessageId ?? this.repliedToMessageId,
      repliedToContent: repliedToContent ?? this.repliedToContent,
      mentions: mentions ?? this.mentions,
      isEphemeral: isEphemeral ?? this.isEphemeral,
      expiresAt: expiresAt ?? this.expiresAt,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'senderId': senderId,
      'senderName': senderName,
      'receiverId': receiverId,
      'content': content,
      'type': type.toString().split('.').last,
      'sentAt': sentAt.millisecondsSinceEpoch,
      'deliveredAt': deliveredAt?.millisecondsSinceEpoch,
      'readAt': readAt?.millisecondsSinceEpoch,
      'isDelivered': isDelivered,
      'isRead': isRead,
      'mediaUrl': mediaUrl,
      'status': status.toString().split('.').last,
      'isForwarded': isForwarded,
      'repliedToMessageId': repliedToMessageId,
      'repliedToContent': repliedToContent,
      'mentions': mentions,
      'isEphemeral': isEphemeral,
      'expiresAt': expiresAt?.millisecondsSinceEpoch,
    };
  }

  factory Message.fromMap(Map<String, dynamic> map) {
    return Message(
      id: map['id'] ?? '',
      senderId: map['senderId'] ?? '',
      senderName: map['senderName'] ?? '',
      receiverId: map['receiverId'] ?? '',
      content: map['content'] ?? '',
      type: MessageType.values.firstWhere(
        (e) => e.toString().split('.').last == map['type'],
        orElse: () => MessageType.text,
      ),
      sentAt: DateTime.fromMillisecondsSinceEpoch(map['sentAt']),
      deliveredAt: map['deliveredAt'] != null
          ? DateTime.fromMillisecondsSinceEpoch(map['deliveredAt'])
          : null,
      readAt: map['readAt'] != null
          ? DateTime.fromMillisecondsSinceEpoch(map['readAt'])
          : null,
      isDelivered: map['isDelivered'] ?? false,
      isRead: map['isRead'] ?? false,
      mediaUrl: map['mediaUrl'],
      status: MessageStatus.values.firstWhere(
        (e) => e.toString().split('.').last == map['status'],
        orElse: () => MessageStatus.sent,
      ),
      isForwarded: map['isForwarded'] ?? false,
      repliedToMessageId: map['repliedToMessageId'],
      repliedToContent: map['repliedToContent'],
      mentions: List<String>.from(map['mentions'] ?? []),
      isEphemeral: map['isEphemeral'] ?? false,
      expiresAt: map['expiresAt'] != null
          ? DateTime.fromMillisecondsSinceEpoch(map['expiresAt'])
          : null,
    );
  }

  @override
  String toString() {
    return 'Message(id: $id, senderName: $senderName, content: $content, sentAt: $sentAt, status: $status)';
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;

    return other is Message &&
        other.id == id &&
        other.senderName == senderName &&
        other.content == content &&
        other.status == status;
  }

  @override
  int get hashCode {
    return id.hashCode ^
        senderName.hashCode ^
        content.hashCode ^
        status.hashCode;
  }
}

enum MessageType {
  text,
  image,
  video,
  audio,
  document,
  location,
  contact,
  system
}

enum MessageStatus { sent, delivered, read, failed }
