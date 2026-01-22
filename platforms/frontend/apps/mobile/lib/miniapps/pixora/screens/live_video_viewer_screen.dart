// Live Video Viewer Screen
// FR-PIX1 - Live Video Viewer Screen
import 'package:flutter/material.dart';

class PixoraLiveVideoViewerScreen extends StatefulWidget {
  const PixoraLiveVideoViewerScreen({super.key});

  @override
  State<PixoraLiveVideoViewerScreen> createState() =>
      _PixoraLiveVideoViewerScreenState();
}

class _PixoraLiveVideoViewerScreenState
    extends State<PixoraLiveVideoViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Live Video Viewer')),
      body: const Center(child: Text('Pixora Live Video Viewer Screen')),
    );
  }
}
