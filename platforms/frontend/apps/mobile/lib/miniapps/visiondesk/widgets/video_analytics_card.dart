import 'package:flutter/material.dart';

class VideoAnalyticsCard extends StatelessWidget {
  final String title;
  final String thumbnailUrl;
  final int views;
  final int likes;
  final int comments;
  final double engagementRate;
  final int watchTimeMinutes;
  final int impressions;
  final double impressionClickThroughRate;
  final String status;
  final String privacyStatus;
  final String category;
  final VoidCallback? onTap;
  final VoidCallback? onEdit;

  const VideoAnalyticsCard({
    super.key,
    required this.title,
    required this.thumbnailUrl,
    required this.views,
    required this.likes,
    required this.comments,
    required this.engagementRate,
    required this.watchTimeMinutes,
    required this.impressions,
    required this.impressionClickThroughRate,
    required this.status,
    required this.privacyStatus,
    required this.category,
    this.onTap,
    this.onEdit,
  });

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: Image.network(
                      thumbnailUrl,
                      width: 120,
                      height: 70,
                      fit: BoxFit.cover,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          title,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w500,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const SizedBox(height: 4),
                        Text(
                          _getStatusText(),
                          style: TextStyle(
                            fontSize: 12,
                            color: _getStatusColor(),
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    onPressed: onEdit,
                    icon: const Icon(Icons.edit),
                    iconSize: 20,
                  ),
                ],
              ),
              const SizedBox(height: 12),
              const Divider(),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _buildMetric(
                    label: 'Views',
                    value: views.toString(),
                    icon: Icons.visibility,
                  ),
                  _buildMetric(
                    label: 'Likes',
                    value: likes.toString(),
                    icon: Icons.thumb_up,
                  ),
                  _buildMetric(
                    label: 'Comments',
                    value: comments.toString(),
                    icon: Icons.comment,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _buildMetric(
                    label: 'Engagement',
                    value: '${engagementRate.toStringAsFixed(2)}%',
                    icon: Icons.trending_up,
                  ),
                  _buildMetric(
                    label: 'Watch Time',
                    value: '${watchTimeMinutes}m',
                    icon: Icons.access_time,
                  ),
                  _buildMetric(
                    label: 'CTR',
                    value: '${impressionClickThroughRate.toStringAsFixed(2)}%',
                    icon: Icons.bar_chart,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  _buildSmallMetric(
                    label: 'Status',
                    value: status,
                  ),
                  const SizedBox(width: 12),
                  _buildSmallMetric(
                    label: 'Privacy',
                    value: privacyStatus,
                  ),
                  const SizedBox(width: 12),
                  _buildSmallMetric(
                    label: 'Category',
                    value: category,
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMetric({
    required String label,
    required String value,
    required IconData icon,
  }) {
    return Expanded(
      child: Column(
        children: [
          Icon(
            icon,
            size: 16,
            color: Colors.grey[600],
          ),
          const SizedBox(height: 4),
          Text(
            value,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: TextStyle(
              fontSize: 10,
              color: Colors.grey[600],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSmallMetric({
    required String label,
    required String value,
  }) {
    return Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: TextStyle(
              fontSize: 10,
              color: Colors.grey[600],
            ),
          ),
          Text(
            value,
            style: const TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
      ),
    );
  }

  String _getStatusText() {
    switch (status.toLowerCase()) {
      case 'published':
        return 'Published';
      case 'scheduled':
        return 'Scheduled';
      case 'processing':
        return 'Processing';
      case 'draft':
        return 'Draft';
      default:
        return status;
    }
  }

  Color _getStatusColor() {
    switch (status.toLowerCase()) {
      case 'published':
        return Colors.green;
      case 'scheduled':
        return Colors.blue;
      case 'processing':
        return Colors.orange;
      case 'draft':
        return Colors.grey;
      default:
        return Colors.grey;
    }
  }
}
