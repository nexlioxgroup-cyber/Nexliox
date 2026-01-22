// Video Watch Page Screen
// FR-STR1.12 - Video Watch Page Screen
import 'package:flutter/material.dart';

class StreamSphereVideoWatchScreen extends StatefulWidget {
  const StreamSphereVideoWatchScreen({super.key});

  @override
  State<StreamSphereVideoWatchScreen> createState() =>
      _StreamSphereVideoWatchScreenState();
}

class _StreamSphereVideoWatchScreenState
    extends State<StreamSphereVideoWatchScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Video')),
      body: const Center(child: Text('StreamSphere Video Watch Page Screen')),
    );
  }
}
