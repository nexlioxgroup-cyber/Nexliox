// History Screen
// FR-STR1.5 - History Screen
import 'package:flutter/material.dart';

class StreamSphereHistoryScreen extends StatefulWidget {
  const StreamSphereHistoryScreen({super.key});

  @override
  State<StreamSphereHistoryScreen> createState() =>
      _StreamSphereHistoryScreenState();
}

class _StreamSphereHistoryScreenState extends State<StreamSphereHistoryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('History')),
      body: const Center(child: Text('StreamSphere History Screen')),
    );
  }
}
