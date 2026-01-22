import 'package:flutter/material.dart';

class QuestionCard extends StatelessWidget {
  final String title;
  final String content;
  final String userName;
  final String userHandle;
  final String timeAgo;
  final int upvotes;
  final int downvotes;
  final int answers;
  final int followers;
  final bool isUpvoted;
  final bool isDownvoted;
  final bool isFollowed;
  final String? bountyAmount;
  final List<String> topics;
  final bool isVerified;
  final bool isAnonymous;
  final String? userAvatar;
  final VoidCallback? onUpvote;
  final VoidCallback? onDownvote;
  final VoidCallback? onAnswer;
  final VoidCallback? onFollow;
  final VoidCallback? onProfileTap;

  const QuestionCard({
    super.key,
    required this.title,
    required this.content,
    required this.userName,
    required this.userHandle,
    required this.timeAgo,
    this.upvotes = 0,
    this.downvotes = 0,
    this.answers = 0,
    this.followers = 0,
    this.isUpvoted = false,
    this.isDownvoted = false,
    this.isFollowed = false,
    this.bountyAmount,
    this.topics = const [],
    this.isVerified = false,
    this.isAnonymous = false,
    this.userAvatar,
    this.onUpvote,
    this.onDownvote,
    this.onAnswer,
    this.onFollow,
    this.onProfileTap,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
      child: Padding(
        padding: const EdgeInsets.all(12.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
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
                              timeAgo,
                              style: TextStyle(
                                color: Colors.grey[600],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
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
                      child: Text('Share'),
                    ),
                    const PopupMenuItem<String>(
                      value: 'save',
                      child: Text('Save'),
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              title,
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              content,
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey[700],
              ),
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
            ),
            if (topics.isNotEmpty) ...[
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                runSpacing: 4,
                children: topics.map((topic) {
                  return Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: Colors.blue[50],
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      topic,
                      style: TextStyle(
                        color: Colors.blue[700],
                        fontSize: 12,
                      ),
                    ),
                  );
                }).toList(),
              ),
            ],
            const SizedBox(height: 12),
            if (bountyAmount != null)
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 8,
                  vertical: 4,
                ),
                decoration: BoxDecoration(
                  color: Colors.green[50],
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: Colors.green),
                ),
                child: Text(
                  'Bounty: $bountyAmount',
                  style: TextStyle(
                    color: Colors.green[700],
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    GestureDetector(
                      onTap: onUpvote,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color:
                              isUpvoted ? Colors.green[100] : Colors.grey[100],
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.arrow_upward,
                              size: 16,
                              color:
                                  isUpvoted ? Colors.green : Colors.grey[600],
                            ),
                            const SizedBox(width: 4),
                            Text(
                              upvotes.toString(),
                              style: TextStyle(
                                color:
                                    isUpvoted ? Colors.green : Colors.grey[600],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    GestureDetector(
                      onTap: onDownvote,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color:
                              isDownvoted ? Colors.red[100] : Colors.grey[100],
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.arrow_downward,
                              size: 16,
                              color:
                                  isDownvoted ? Colors.red : Colors.grey[600],
                            ),
                            const SizedBox(width: 4),
                            Text(
                              downvotes.toString(),
                              style: TextStyle(
                                color:
                                    isDownvoted ? Colors.red : Colors.grey[600],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  children: [
                    GestureDetector(
                      onTap: onAnswer,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.comment_outlined,
                              size: 16,
                              color: Colors.grey[600],
                            ),
                            const SizedBox(width: 4),
                            Text(
                              answers.toString(),
                              style: TextStyle(
                                color: Colors.grey[600],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    GestureDetector(
                      onTap: onFollow,
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              isFollowed
                                  ? Icons.bookmark
                                  : Icons.bookmark_border,
                              size: 16,
                              color:
                                  isFollowed ? Colors.blue : Colors.grey[600],
                            ),
                            const SizedBox(width: 4),
                            Text(
                              followers.toString(),
                              style: TextStyle(
                                color: Colors.grey[600],
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
