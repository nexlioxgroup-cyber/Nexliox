import 'package:flutter/material.dart';

class AnalyticsScreen extends StatefulWidget {
  const AnalyticsScreen({super.key});

  @override
  State<AnalyticsScreen> createState() => _AnalyticsScreenState();
}

class _AnalyticsScreenState extends State<AnalyticsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Analytics'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Theme.of(context).colorScheme.onPrimary,
      ),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Analytics Overview Card
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.analytics),
                  title: const Text('Overview Analytics'),
                  subtitle: const Text('View overall channel performance'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(
                        context, '/visiondesk/overview-analytics');
                  },
                ),
              ),
              const SizedBox(height: 16),

              // Content Analytics Card
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.bar_chart),
                  title: const Text('Content Analytics'),
                  subtitle:
                      const Text('Analyze individual content performance'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(
                        context, '/visiondesk/content-analytics');
                  },
                ),
              ),
              const SizedBox(height: 16),

              // Audience Analytics Card
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.people),
                  title: const Text('Audience Analytics'),
                  subtitle: const Text('Understand your audience demographics'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(
                        context, '/visiondesk/audience-analytics');
                  },
                ),
              ),
              const SizedBox(height: 16),

              // Revenue Analytics Card
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.monetization_on),
                  title: const Text('Revenue Analytics'),
                  subtitle: const Text('Track your earnings and monetization'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(
                        context, '/visiondesk/revenue-analytics');
                  },
                ),
              ),
              const SizedBox(height: 16),

              // Real-Time Analytics Card
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.timeline),
                  title: const Text('Real-Time Analytics'),
                  subtitle: const Text('View live performance metrics'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(
                        context, '/visiondesk/real-time-analytics');
                  },
                ),
              ),
              const SizedBox(height: 16),

              // Advanced Analytics Card
              Card(
                elevation: 4,
                child: ListTile(
                  leading: const Icon(Icons.insights),
                  title: const Text('Advanced Analytics'),
                  subtitle: const Text('Detailed analytics and insights'),
                  trailing: const Icon(Icons.arrow_forward_ios),
                  onTap: () {
                    Navigator.pushNamed(
                        context, '/visiondesk/advanced-analytics');
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
