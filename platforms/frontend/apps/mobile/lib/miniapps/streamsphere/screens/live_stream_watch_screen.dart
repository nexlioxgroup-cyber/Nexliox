// Live Stream Watch Page Screen
// FR-STR1.14 - Live Stream Watch Page Screen
import 'package:flutter/material.dart';

class StreamSphereLiveStreamWatchScreen extends StatefulWidget {
  const StreamSphereLiveStreamWatchScreen({super.key});

  @override
  State<StreamSphereLiveStreamWatchScreen> createState() =>
      _StreamSphereLiveStreamWatchScreenState();
}

class _StreamSphereLiveStreamWatchScreenState
    extends State<StreamSphereLiveStreamWatchScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Live Stream')),
      body: const Center(
        child: Text('StreamSphere Live Stream Watch Page Screen'),
      ),
    );
  }
}
