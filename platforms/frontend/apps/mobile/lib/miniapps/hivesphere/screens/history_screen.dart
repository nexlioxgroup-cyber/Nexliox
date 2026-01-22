// History Screen
// FR-HIV1.3 - History Screen
import 'package:flutter/material.dart';

class HiveSphereHistoryScreen extends StatefulWidget {
  const HiveSphereHistoryScreen({super.key});

  @override
  State<HiveSphereHistoryScreen> createState() =>
      _HiveSphereHistoryScreenState();
}

class _HiveSphereHistoryScreenState extends State<HiveSphereHistoryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('History'),
        backgroundColor: Colors.orange,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('History Screen'),
      ),
    );
  }
}
