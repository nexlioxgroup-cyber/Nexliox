// Insights / Analytics Screen
// FR-PIX1 - Insights / Analytics Screen
import 'package:flutter/material.dart';

class PixoraInsightsAnalyticsScreen extends StatefulWidget {
  const PixoraInsightsAnalyticsScreen({super.key});

  @override
  State<PixoraInsightsAnalyticsScreen> createState() =>
      _PixoraInsightsAnalyticsScreenState();
}

class _PixoraInsightsAnalyticsScreenState
    extends State<PixoraInsightsAnalyticsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Insights / Analytics')),
      body: const Center(child: Text('Pixora Insights / Analytics Screen')),
    );
  }
}
