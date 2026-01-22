// Shorts Viewer Screen
// FR-STR1.13 - Shorts Viewer Screen
import 'package:flutter/material.dart';

class StreamSphereShortsViewerScreen extends StatefulWidget {
  const StreamSphereShortsViewerScreen({super.key});

  @override
  State<StreamSphereShortsViewerScreen> createState() =>
      _StreamSphereShortsViewerScreenState();
}

class _StreamSphereShortsViewerScreenState
    extends State<StreamSphereShortsViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Shorts')),
      body: const Center(child: Text('StreamSphere Shorts Viewer Screen')),
    );
  }
}
