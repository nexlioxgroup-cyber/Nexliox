// Content Analytics Screen
// FR-VIS1.2 - Content Analytics Screen
import 'package:flutter/material.dart';

// Define Analytics model
class AnalyticsData {
  final String title;
  final num value; // Changed from int to num to support both int and double
  final String change;
  final Color color;

  AnalyticsData({
    required this.title,
    required this.value,
    required this.change,
    required this.color,
  });
}

class VisionDeskContentAnalyticsScreen extends StatefulWidget {
  const VisionDeskContentAnalyticsScreen({super.key});

  @override
  State<VisionDeskContentAnalyticsScreen> createState() =>
      _VisionDeskContentAnalyticsScreenState();
}

class _VisionDeskContentAnalyticsScreenState
    extends State<VisionDeskContentAnalyticsScreen> {
  List<AnalyticsData> _analyticsData = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadAnalytics();
  }

  Future<void> _loadAnalytics() async {
    setState(() {
      _isLoading = true;
    });

    // Simulate API call
    await Future.delayed(const Duration(seconds: 1));

    // Mock data
    _analyticsData = [
      AnalyticsData(
        title: 'Views',
        value: 12543,
        change: '+12%',
        color: Colors.blue,
      ),
      AnalyticsData(
        title: 'Watch Time',
        value: 245,
        change: '+8%',
        color: Colors.green,
      ),
      AnalyticsData(
        title: 'Subscribers',
        value: 123,
        change: '+5%',
        color: Colors.orange,
      ),
      AnalyticsData(
        title: 'Engagement',
        value: 4.2, // Now using double since value field is num type
        change: '+3%',
        color: Colors.purple,
      ),
    ];

    setState(() {
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Content Analytics'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                children: [
                  // Summary cards
                  GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    gridDelegate:
                        const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      crossAxisSpacing: 16.0,
                      mainAxisSpacing: 16.0,
                      childAspectRatio: 1.2,
                    ),
                    itemCount: _analyticsData.length,
                    itemBuilder: (context, index) {
                      final data = _analyticsData[index];
                      return Card(
                        elevation: 4,
                        child: Padding(
                          padding: const EdgeInsets.all(16.0),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Text(
                                data.title,
                                style: const TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w500,
                                  color: Colors.grey,
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                data.value is int
                                    ? data.value.toString()
                                    : data.value.toStringAsFixed(1),
                                style: const TextStyle(
                                  fontSize: 24,
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                data.change,
                                style: TextStyle(
                                  fontSize: 12,
                                  color: data.color,
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                  const SizedBox(height: 16),
                  // Chart placeholder
                  Expanded(
                    child: Card(
                      elevation: 4,
                      child: Padding(
                        padding: const EdgeInsets.all(16.0),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Performance Over Time',
                              style: TextStyle(
                                fontSize: 18,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 16),
                            Expanded(
                              child: Container(
                                decoration: BoxDecoration(
                                  border:
                                      Border.all(color: Colors.grey.shade300),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: const Center(
                                  child: Text('Analytics Chart'),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
    );
  }
}
