// Poll View Screen
// FR-STR1.28 - Poll View Screen
import 'package:flutter/material.dart';

class StreamSpherePollViewScreen extends StatefulWidget {
  const StreamSpherePollViewScreen({super.key});

  @override
  State<StreamSpherePollViewScreen> createState() =>
      _StreamSpherePollViewScreenState();
}

class _StreamSpherePollViewScreenState
    extends State<StreamSpherePollViewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Poll')),
      body: const Center(child: Text('StreamSphere Poll View Screen')),
    );
  }
}
