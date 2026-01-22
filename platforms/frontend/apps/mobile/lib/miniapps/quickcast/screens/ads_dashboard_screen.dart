// Ads Dashboard Screen
// FR-PIP1.27 - Ads Dashboard Screen
import 'package:flutter/material.dart';

class QuickCastAdsDashboardScreen extends StatefulWidget {
  const QuickCastAdsDashboardScreen({super.key});

  @override
  State<QuickCastAdsDashboardScreen> createState() =>
      _QuickCastAdsDashboardScreenState();
}

class _QuickCastAdsDashboardScreenState
    extends State<QuickCastAdsDashboardScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Ads Dashboard')),
      body: const Center(child: Text('QuickCast Ads Dashboard Screen')),
    );
  }
}
