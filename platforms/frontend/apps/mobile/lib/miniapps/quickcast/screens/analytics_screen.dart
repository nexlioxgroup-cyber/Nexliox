// Analytics Screen
// FR-PIP1.28 - Analytics Screen
import 'package:flutter/material.dart';

class QuickCastAnalyticsScreen extends StatefulWidget {
  const QuickCastAnalyticsScreen({super.key});

  @override
  State<QuickCastAnalyticsScreen> createState() =>
      _QuickCastAnalyticsScreenState();
}

class _QuickCastAnalyticsScreenState extends State<QuickCastAnalyticsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Analytics')),
      body: const Center(child: Text('QuickCast Analytics Screen')),
    );
  }
}
