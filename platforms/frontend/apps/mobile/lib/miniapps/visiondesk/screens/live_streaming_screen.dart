// Live Streaming Screen
// FR-VIS1.4 - Live Streaming Screen
import 'package:flutter/material.dart';

class VisionDeskLiveStreamingScreen extends StatefulWidget {
  const VisionDeskLiveStreamingScreen({super.key});

  @override
  State<VisionDeskLiveStreamingScreen> createState() =>
      _VisionDeskLiveStreamingScreenState();
}

class _VisionDeskLiveStreamingScreenState
    extends State<VisionDeskLiveStreamingScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Live Streaming')),
      body: const Center(child: Text('VisionDesk Live Streaming Screen')),
    );
  }
}
