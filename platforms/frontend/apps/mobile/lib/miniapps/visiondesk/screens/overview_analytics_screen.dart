// Overview Analytics Screen
// FR-VIS1.20 - Overview Analytics
import 'package:flutter/material.dart';
import 'package:syncfusion_flutter_charts/charts.dart';

class VisionDeskOverviewAnalyticsScreen extends StatefulWidget {
  const VisionDeskOverviewAnalyticsScreen({super.key});

  @override
  State<VisionDeskOverviewAnalyticsScreen> createState() =>
      _VisionDeskOverviewAnalyticsScreenState();
}

class _VisionDeskOverviewAnalyticsScreenState
    extends State<VisionDeskOverviewAnalyticsScreen> {
  // ignore: unused_field
  final DateTime _startDate = DateTime.now().subtract(const Duration(days: 30));
  // ignore: unused_field
  final DateTime _endDate = DateTime.now();
  String _timeRange = 'Last 30 days';
  String _metric = 'Views';

  // Mock data for analytics
  final List<ChartData> _viewsData = [
    ChartData(day: 'Dec 1', value: 1200),
    ChartData(day: 'Dec 5', value: 1800),
    ChartData(day: 'Dec 10', value: 2100),
    ChartData(day: 'Dec 15', value: 1600),
    ChartData(day: 'Dec 20', value: 2400),
    ChartData(day: 'Dec 25', value: 3200),
    ChartData(day: 'Dec 28', value: 2800),
  ];

  final List<ChartData> _engagementData = [
    ChartData(day: 'Dec 1', value: 45),
    ChartData(day: 'Dec 5', value: 52),
    ChartData(day: 'Dec 10', value: 48),
    ChartData(day: 'Dec 15', value: 55),
    ChartData(day: 'Dec 20', value: 60),
    ChartData(day: 'Dec 25', value: 58),
    ChartData(day: 'Dec 28', value: 62),
  ];

  final List<SummaryStat> _summaryStats = [
    SummaryStat(
        title: 'Total Views', value: '24.5K', change: '+12%', isPositive: true),
    SummaryStat(
        title: 'Watch Time',
        value: '1,240 hrs',
        change: '+8%',
        isPositive: true),
    SummaryStat(
        title: 'Subscribers', value: '1,842', change: '+5%', isPositive: true),
    SummaryStat(
        title: 'Engagement Rate',
        value: '6.2%',
        change: '+1.2%',
        isPositive: true),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Overview Analytics'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              // TODO: Refresh analytics data
            },
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          children: [
            // Time range and metric selectors
            Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _timeRange,
                    decoration: const InputDecoration(
                      labelText: 'Time Range',
                      border: OutlineInputBorder(),
                    ),
                    items: const [
                      DropdownMenuItem(
                          value: 'Last 7 days', child: Text('Last 7 days')),
                      DropdownMenuItem(
                          value: 'Last 30 days', child: Text('Last 30 days')),
                      DropdownMenuItem(
                          value: 'Last 90 days', child: Text('Last 90 days')),
                      DropdownMenuItem(value: 'Custom', child: Text('Custom')),
                    ],
                    onChanged: (value) {
                      setState(() {
                        _timeRange = value!;
                      });
                    },
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _metric,
                    decoration: const InputDecoration(
                      labelText: 'Metric',
                      border: OutlineInputBorder(),
                    ),
                    items: const [
                      DropdownMenuItem(value: 'Views', child: Text('Views')),
                      DropdownMenuItem(
                          value: 'Watch Time', child: Text('Watch Time')),
                      DropdownMenuItem(
                          value: 'Engagement', child: Text('Engagement')),
                      DropdownMenuItem(
                          value: 'Subscribers', child: Text('Subscribers')),
                    ],
                    onChanged: (value) {
                      setState(() {
                        _metric = value!;
                      });
                    },
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),

            // Summary stats
            SizedBox(
              height: 120,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                itemCount: _summaryStats.length,
                itemBuilder: (context, index) {
                  final stat = _summaryStats[index];
                  return Card(
                    child: Container(
                      width: 200,
                      padding: const EdgeInsets.all(16.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            stat.title,
                            style: TextStyle(
                              fontSize: 12,
                              color: Colors.grey[600],
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            stat.value,
                            style: const TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Row(
                            children: [
                              Icon(
                                stat.isPositive
                                    ? Icons.trending_up
                                    : Icons.trending_down,
                                size: 16,
                                color:
                                    stat.isPositive ? Colors.green : Colors.red,
                              ),
                              const SizedBox(width: 4),
                              Text(
                                stat.change,
                                style: TextStyle(
                                  fontSize: 12,
                                  color: stat.isPositive
                                      ? Colors.green
                                      : Colors.red,
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 16),

            // Chart
            Expanded(
              child: Container(
                decoration: BoxDecoration(
                  border: Border.all(color: Colors.grey),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: SfCartesianChart(
                  primaryXAxis: const CategoryAxis(),
                  primaryYAxis: const NumericAxis(),
                  title: ChartTitle(text: _metric),
                  series: _getSeries(),
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Quick insights
            Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: Colors.blue[50],
                border: Border.all(color: Colors.blue),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Quick Insights',
                    style: TextStyle(fontWeight: FontWeight.bold),
                  ),
                  SizedBox(height: 8),
                  Text(
                      '• Your top performing video this period is "How to Use VisionDesk" with 4,200 views'),
                  SizedBox(height: 4),
                  Text(
                      '• Audience retention is highest in the first 30 seconds of your videos'),
                  SizedBox(height: 4),
                  Text('• Most popular viewing time is between 6-9 PM'),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<CartesianSeries<ChartData, String>> _getSeries() {
    return <CartesianSeries<ChartData, String>>[
      LineSeries<ChartData, String>(
        dataSource: _metric == 'Engagement' ? _engagementData : _viewsData,
        xValueMapper: (ChartData data, _) => data.day,
        yValueMapper: (ChartData data, _) => data.value,
        name: _metric,
        color: Colors.blue,
        width: 2,
        markerSettings: const MarkerSettings(isVisible: true),
        animationDuration: 1000,
      )
    ];
  }
}

class ChartData {
  final String day;
  final double value;

  ChartData({required this.day, required this.value});
}

class SummaryStat {
  final String title;
  final String value;
  final String change;
  final bool isPositive;

  SummaryStat({
    required this.title,
    required this.value,
    required this.change,
    required this.isPositive,
  });
}
