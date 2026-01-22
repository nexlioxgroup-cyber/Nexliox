// StreamSphere Studio Dashboard Screen
// FR-STR1.36 - StreamSphere Studio Dashboard Screen
import 'package:flutter/material.dart';

class StreamSphereStudioDashboardScreen extends StatefulWidget {
  const StreamSphereStudioDashboardScreen({super.key});

  @override
  State<StreamSphereStudioDashboardScreen> createState() =>
      _StreamSphereStudioDashboardScreenState();
}

class _StreamSphereStudioDashboardScreenState
    extends State<StreamSphereStudioDashboardScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Studio Dashboard')),
      body: const Center(child: Text('StreamSphere Studio Dashboard Screen')),
    );
  }
}
