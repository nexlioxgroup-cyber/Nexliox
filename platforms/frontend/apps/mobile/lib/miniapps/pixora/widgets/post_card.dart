import 'package:flutter/material.dart';

class PostCard extends StatelessWidget {
  final String userName;
  final String userHandle;
  final String? caption;
  final String? imageUrl;
  final String? videoUrl;
  final int likes;
  final int comments;
  final int shares;
  final bool isLiked;
  final bool isBookmarked;
  final String? location;
  final bool isVerified;
  final String? userAvatar;
  final String privacy; // public, followers, private
  final VoidCallback? onLike;
  final VoidCallback? onComment;
  final VoidCallback? onShare;
  final VoidCallback? onBookmark;
  final VoidCallback? onProfileTap;

  const PostCard({
    super.key,
    required this.userName,
    required this.userHandle,
    this.caption,
    this.imageUrl,
    this.videoUrl,
    this.likes = 0,
    this.comments = 0,
    this.shares = 0,
    this.isLiked = false,
    this.isBookmarked = false,
    this.location,
    this.isVerified = false,
    this.userAvatar,
    this.privacy = 'public',
    this.onLike,
    this.onComment,
    this.onShare,
    this.onBookmark,
    this.onProfileTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.all(12.0),
            child: Row(
              children: [
                InkWell(
                  onTap: onProfileTap,
                  child: CircleAvatar(
                    radius: 20,
                    backgroundImage:
                        userAvatar != null ? NetworkImage(userAvatar!) : null,
                    backgroundColor: Colors.grey[300],
                    child: userAvatar == null
                        ? Icon(
                            Icons.person,
                            color: Colors.grey[600],
                          )
                        : null,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      InkWell(
                        onTap: onProfileTap,
                        child: Row(
                          children: [
                            Text(
                              userName,
                              style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 14,
                              ),
                            ),
                            const SizedBox(width: 4),
                            if (isVerified)
                              Icon(
                                Icons.verified,
                                color: Colors.blue[400],
                                size: 14,
                              ),
                            const Spacer(),
                            Text(
                              userHandle,
                              style: TextStyle(
                                color: Colors.grey[600],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                      if (location != null)
                        Text(
                          location!,
                          style: TextStyle(
                            color: Colors.grey[600],
                            fontSize: 12,
                          ),
                        ),
                    ],
                  ),
                ),
                PopupMenuButton<String>(
                  onSelected: (String result) {
                    // Handle menu selection
                  },
                  itemBuilder: (BuildContext context) => [
                    const PopupMenuItem<String>(
                      value: 'report',
                      child: Text('Report'),
                    ),
                    const PopupMenuItem<String>(
                      value: 'share',
                      child: Text('Share to...'),
                    ),
                    if (isBookmarked)
                      const PopupMenuItem<String>(
                        value: 'unsave',
                        child: Text('Unsave'),
                      )
                    else
                      const PopupMenuItem<String>(
                        value: 'save',
                        child: Text('Save'),
                      ),
                  ],
                ),
              ],
            ),
          ),
          if (caption != null && caption!.isNotEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12.0),
              child: Text(
                caption!,
                style: const TextStyle(fontSize: 14),
              ),
            ),
          if (caption != null && caption!.isNotEmpty) const SizedBox(height: 8),
          if (imageUrl != null || videoUrl != null)
            ClipRRect(
              borderRadius: BorderRadius.circular(0),
              child: imageUrl != null
                  ? Image.network(
                      imageUrl!,
                      width: double.infinity,
                      height: 300,
                      fit: BoxFit.cover,
                    )
                  : videoUrl != null
                      ? Container(
                          width: double.infinity,
                          height: 300,
                          color: Colors.black,
                          child: const Icon(
                            Icons.play_circle,
                            color: Colors.white,
                            size: 60,
                          ),
                        )
                      : Container(),
            ),
          Padding(
            padding: const EdgeInsets.all(12.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: [
                    _buildAction(
                      icon: isLiked ? Icons.favorite : Icons.favorite_border,
                      label: likes.toString(),
                      color: isLiked ? Colors.red : null,
                      onTap: onLike,
                    ),
                    _buildAction(
                      icon: Icons.comment_outlined,
                      label: comments.toString(),
                      onTap: onComment,
                    ),
                    _buildAction(
                      icon: Icons.share_outlined,
                      label: shares.toString(),
                      onTap: onShare,
                    ),
                    _buildAction(
                      icon:
                          isBookmarked ? Icons.bookmark : Icons.bookmark_border,
                      label: '',
                      onTap: onBookmark,
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAction({
    required IconData icon,
    required String label,
    Color? color,
    VoidCallback? onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 12),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              color: color ?? Colors.grey[600],
              size: 16,
            ),
            if (label.isNotEmpty) ...[
              const SizedBox(width: 4),
              Text(
                label,
                style: TextStyle(
                  color: color ?? Colors.grey[600],
                  fontSize: 14,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
