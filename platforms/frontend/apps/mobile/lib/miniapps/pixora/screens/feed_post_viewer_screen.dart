// Feed Post Viewer Screen
// FR-PIX1 - Feed Post Viewer Screen
import 'package:flutter/material.dart';

class PixoraFeedPostViewerScreen extends StatefulWidget {
  const PixoraFeedPostViewerScreen({super.key});

  @override
  State<PixoraFeedPostViewerScreen> createState() =>
      _PixoraFeedPostViewerScreenState();
}

class _PixoraFeedPostViewerScreenState
    extends State<PixoraFeedPostViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Feed Post Viewer')),
      body: const Center(child: Text('Pixora Feed Post Viewer Screen')),
    );
  }
}
