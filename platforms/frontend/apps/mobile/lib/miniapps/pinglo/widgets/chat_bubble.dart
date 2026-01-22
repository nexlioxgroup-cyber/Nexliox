import 'package:flutter/material.dart';

class ChatBubble extends StatelessWidget {
  final String message;
  final bool isMe;
  final bool isDelivered;
  final bool isRead;
  final DateTime timestamp;
  final String? imageUrl;
  final String? videoUrl;
  final bool showAvatar;
  final String? avatarUrl;
  final String senderName;
  final VoidCallback? onReply;
  final VoidCallback? onForward;
  final VoidCallback? onDelete;
  final bool isEphemeral;

  const ChatBubble({
    super.key,
    required this.message,
    required this.isMe,
    this.isDelivered = false,
    this.isRead = false,
    required this.timestamp,
    this.imageUrl,
    this.videoUrl,
    this.showAvatar = true,
    this.avatarUrl,
    this.senderName = '',
    this.onReply,
    this.onForward,
    this.onDelete,
    this.isEphemeral = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: EdgeInsets.only(
        left: isMe ? 60 : 16,
        right: isMe ? 16 : 60,
        top: 4,
        bottom: 4,
      ),
      child: Row(
        mainAxisAlignment:
            isMe ? MainAxisAlignment.end : MainAxisAlignment.start,
        children: [
          if (!isMe && showAvatar)
            CircleAvatar(
              radius: 16,
              backgroundImage:
                  avatarUrl != null ? NetworkImage(avatarUrl!) : null,
              backgroundColor: Colors.grey[300],
              child: avatarUrl == null
                  ? Icon(
                      Icons.person,
                      color: Colors.grey[600],
                    )
                  : null,
            ),
          if (!isMe && showAvatar) const SizedBox(width: 8),
          Flexible(
            child: Container(
              decoration: BoxDecoration(
                color: isMe ? Colors.blue[100] : Colors.grey[200],
                borderRadius: BorderRadius.only(
                  topLeft: const Radius.circular(12),
                  topRight: const Radius.circular(12),
                  bottomLeft: Radius.circular(isMe ? 12 : 0),
                  bottomRight: Radius.circular(isMe ? 0 : 12),
                ),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (!isMe && showAvatar)
                    Padding(
                      padding: const EdgeInsets.only(
                        left: 8,
                        right: 8,
                        top: 4,
                      ),
                      child: Text(
                        senderName,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.bold,
                          color: Colors.grey[700],
                        ),
                      ),
                    ),
                  if (imageUrl != null)
                    ClipRRect(
                      borderRadius: BorderRadius.circular(12),
                      child: Image.network(
                        imageUrl!,
                        width: 200,
                        height: 200,
                        fit: BoxFit.cover,
                      ),
                    ),
                  if (videoUrl != null)
                    ClipRRect(
                      borderRadius: BorderRadius.circular(12),
                      child: Container(
                        width: 200,
                        height: 200,
                        color: Colors.black,
                        child: const Icon(
                          Icons.play_circle,
                          color: Colors.white,
                          size: 50,
                        ),
                      ),
                    ),
                  if (message.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.all(8.0),
                      child: Text(
                        message,
                        style: TextStyle(
                          color: Colors.grey[800],
                          fontSize: 14,
                        ),
                      ),
                    ),
                  Padding(
                    padding: const EdgeInsets.only(
                      right: 8,
                      bottom: 4,
                      left: 8,
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        Text(
                          _formatTime(timestamp),
                          style: TextStyle(
                            fontSize: 10,
                            color: Colors.grey[600],
                          ),
                        ),
                        if (isMe) ...[
                          const SizedBox(width: 4),
                          if (isEphemeral)
                            Icon(
                              Icons.timer,
                              size: 12,
                              color: Colors.grey[600],
                            )
                          else
                            Icon(
                              _getStatusIcon(),
                              size: 12,
                              color: _getStatusColor(),
                            ),
                        ],
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  String _formatTime(DateTime time) {
    return '${time.hour}:${time.minute.toString().padLeft(2, '0')}';
  }

  IconData _getStatusIcon() {
    if (isRead) {
      return Icons.done_all;
    } else if (isDelivered) {
      return Icons.done_all;
    } else {
      return Icons.done;
    }
  }

  Color _getStatusColor() {
    if (isRead) {
      return Colors.blue;
    } else if (isDelivered) {
      return Colors.grey;
    } else {
      return Colors.grey;
    }
  }
}
