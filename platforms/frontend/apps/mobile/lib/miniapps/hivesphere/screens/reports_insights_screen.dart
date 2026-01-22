// Reports & Insights Screen
// FR-HIV1.43 - Reports & Insights
import 'package:flutter/material.dart';
import 'package:syncfusion_flutter_charts/charts.dart';

class HiveSphereReportsInsightsScreen extends StatefulWidget {
  const HiveSphereReportsInsightsScreen({super.key});

  @override
  State<HiveSphereReportsInsightsScreen> createState() =>
      _HiveSphereReportsInsightsScreenState();
}

class _HiveSphereReportsInsightsScreenState
    extends State<HiveSphereReportsInsightsScreen> {
  final int _totalReports = 127;
  final int _pendingReports = 23;
  final int _resolvedReports = 104;
  final double _resolutionRate = 81.9;

  final List<ReportCategory> _reportCategories = [
    ReportCategory(name: 'Spam', count: 35, color: Colors.red),
    ReportCategory(name: 'Harassment', count: 28, color: Colors.orange),
    ReportCategory(name: 'Rule Violation', count: 25, color: Colors.yellow),
    ReportCategory(name: 'Misinformation', count: 20, color: Colors.blue),
    ReportCategory(
        name: 'Inappropriate Content', count: 19, color: Colors.purple),
  ];

  final List<ChartData> _dailyReports = [
    ChartData(day: 'Mon', reports: 15),
    ChartData(day: 'Tue', reports: 22),
    ChartData(day: 'Wed', reports: 18),
    ChartData(day: 'Thu', reports: 25),
    ChartData(day: 'Fri', reports: 20),
    ChartData(day: 'Sat', reports: 12),
    ChartData(day: 'Sun', reports: 15),
  ];

  final List<RecentReport> _recentReports = [
    RecentReport(
      id: '1',
      type: 'Post',
      title: 'Misleading information',
      community: 'News',
      reporter: 'User123',
      timestamp: DateTime.now().subtract(const Duration(hours: 2)),
      status: 'Resolved',
    ),
    RecentReport(
      id: '2',
      type: 'Comment',
      title: 'Harassment in discussion',
      community: 'General',
      reporter: 'User456',
      timestamp: DateTime.now().subtract(const Duration(hours: 5)),
      status: 'Pending',
    ),
    RecentReport(
      id: '3',
      type: 'Post',
      title: 'Spam content',
      community: 'Technology',
      reporter: 'User789',
      timestamp: DateTime.now().subtract(const Duration(hours: 8)),
      status: 'Resolved',
    ),
    RecentReport(
      id: '4',
      type: 'Comment',
      title: 'Rule violation',
      community: 'Discussion',
      reporter: 'User101',
      timestamp: DateTime.now().subtract(const Duration(hours: 12)),
      status: 'Under Review',
    ),
    RecentReport(
      id: '5',
      type: 'Post',
      title: 'Inappropriate images',
      community: 'Photos',
      reporter: 'User202',
      timestamp: DateTime.now().subtract(const Duration(hours: 15)),
      status: 'Resolved',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Reports & Insights'),
        actions: [
          PopupMenuButton<String>(
            onSelected: (String value) {
              if (value == 'export') {
                // TODO: Export reports
              } else if (value == 'settings') {
                // TODO: Navigate to report settings
              }
            },
            itemBuilder: (BuildContext context) {
              return [
                const PopupMenuItem<String>(
                  value: 'export',
                  child: Text('Export Data'),
                ),
                const PopupMenuItem<String>(
                  value: 'settings',
                  child: Text('Report Settings'),
                ),
              ];
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Stats cards
              const Text(
                'Overview',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: _buildStatCard(
                      'Total Reports',
                      '$_totalReports',
                      Icons.flag,
                      Colors.red,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildStatCard(
                      'Pending',
                      '$_pendingReports',
                      Icons.pending_actions,
                      Colors.orange,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: _buildStatCard(
                      'Resolved',
                      '$_resolvedReports',
                      Icons.check_circle,
                      Colors.green,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildStatCard(
                      'Resolution Rate',
                      '${_resolutionRate.toStringAsFixed(1)}%',
                      Icons.trending_up,
                      Colors.blue,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 24),

              // Charts
              const Text(
                'Reports by Category',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 16),
              Container(
                height: 200,
                decoration: BoxDecoration(
                  color: Colors.grey[50],
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.grey[300]!),
                ),
                child: SfCircularChart(
                  title: const ChartTitle(text: 'Report Categories'),
                  legend: const Legend(
                      isVisible: true, position: LegendPosition.bottom),
                  series: _getPieSeries(),
                ),
              ),

              const SizedBox(height: 24),

              const Text(
                'Daily Reports',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 16),
              Container(
                height: 200,
                decoration: BoxDecoration(
                  color: Colors.grey[50],
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.grey[300]!),
                ),
                child: SfCartesianChart(
                  primaryXAxis: const CategoryAxis(),
                  primaryYAxis: const NumericAxis(),
                  series: _getColumnSeries(),
                ),
              ),

              const SizedBox(height: 24),

              // Recent reports
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Recent Reports',
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  TextButton(
                    onPressed: () {
                      // TODO: View all reports
                    },
                    child: const Text('View All'),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              ..._recentReports.map((report) => Card(
                    child: ListTile(
                      leading: CircleAvatar(
                        backgroundColor: _getStatusColor(report.status),
                        child: Icon(
                          report.type == 'Post' ? Icons.feed : Icons.comment,
                          color: Colors.white,
                        ),
                      ),
                      title: Text(
                        report.title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      subtitle: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'r/${report.community} • ${report.type}',
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.grey[600],
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            'Reported by ${report.reporter} • ${_formatTimeAgo(report.timestamp)}',
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.grey[600],
                            ),
                          ),
                        ],
                      ),
                      trailing: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: _getStatusColor(report.status),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          report.status,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 12,
                          ),
                        ),
                      ),
                      onTap: () {
                        // TODO: View report details
                      },
                    ),
                  )),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildStatCard(
      String title, String value, IconData icon, Color color) {
    return Card(
      child: Container(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: color.withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(icon, color: color),
                ),
                const Spacer(),
                Text(
                  value,
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    color: color,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              title,
              style: const TextStyle(fontSize: 14),
            ),
          ],
        ),
      ),
    );
  }

  List<CircularSeries<ReportCategory, String>> _getPieSeries() {
    return <CircularSeries<ReportCategory, String>>[
      PieSeries<ReportCategory, String>(
        dataSource: _reportCategories,
        xValueMapper: (ReportCategory report, _) => report.name,
        yValueMapper: (ReportCategory report, _) => report.count,
        pointColorMapper: (ReportCategory report, _) => report.color,
        dataLabelMapper: (ReportCategory report, _) => '${report.count}',
        dataLabelSettings: const DataLabelSettings(
          isVisible: true,
          labelPosition: ChartDataLabelPosition.outside,
        ),
        animationDuration: 1000,
      )
    ];
  }

  List<CartesianSeries<ChartData, String>> _getColumnSeries() {
    return <CartesianSeries<ChartData, String>>[
      ColumnSeries<ChartData, String>(
        dataSource: _dailyReports,
        xValueMapper: (ChartData data, _) => data.day,
        yValueMapper: (ChartData data, _) => data.reports,
        name: 'Reports',
        color: Colors.blue,
        animationDuration: 1000,
      )
    ];
  }

  Color _getStatusColor(String status) {
    switch (status.toLowerCase()) {
      case 'pending':
        return Colors.orange;
      case 'resolved':
        return Colors.green;
      case 'under review':
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  String _formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inDays > 0) {
      return '${difference.inDays}d ago';
    } else if (difference.inHours > 0) {
      return '${difference.inHours}h ago';
    } else if (difference.inMinutes > 0) {
      return '${difference.inMinutes}m ago';
    } else {
      return 'Just now';
    }
  }
}

class ReportCategory {
  final String name;
  final int count;
  final Color color;

  ReportCategory({
    required this.name,
    required this.count,
    required this.color,
  });
}

class ChartData {
  final String day;
  final int reports;

  ChartData({
    required this.day,
    required this.reports,
  });
}

class RecentReport {
  final String id;
  final String type;
  final String title;
  final String community;
  final String reporter;
  final DateTime timestamp;
  final String status;

  RecentReport({
    required this.id,
    required this.type,
    required this.title,
    required this.community,
    required this.reporter,
    required this.timestamp,
    required this.status,
  });
}
