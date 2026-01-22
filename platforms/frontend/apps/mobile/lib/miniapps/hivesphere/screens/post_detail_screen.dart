// Post Detail Screen
// FR-HIV5 - Post Detail Screen
import 'package:flutter/material.dart';

class HiveSpherePostDetailScreen extends StatefulWidget {
  const HiveSpherePostDetailScreen({super.key});

  @override
  State<HiveSpherePostDetailScreen> createState() =>
      _HiveSpherePostDetailScreenState();
}

class _HiveSpherePostDetailScreenState
    extends State<HiveSpherePostDetailScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Post Detail')),
      body: const Center(child: Text('HiveSphere Post Detail Screen')),
    );
  }
}
