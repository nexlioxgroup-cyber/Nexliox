// Media Viewer (Image/Video) Screen
// FR-PIP1.14 - Media Viewer Screen
import 'package:flutter/material.dart';

class QuickCastMediaViewerScreen extends StatefulWidget {
  const QuickCastMediaViewerScreen({super.key});

  @override
  State<QuickCastMediaViewerScreen> createState() =>
      _QuickCastMediaViewerScreenState();
}

class _QuickCastMediaViewerScreenState
    extends State<QuickCastMediaViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Media'),
        actions: [
          IconButton(
            icon: const Icon(Icons.share),
            onPressed: () {
              // Share media
            },
          ),
        ],
      ),
      body: const Center(
        child: Text('QuickCast Media Viewer (Image/Video) Screen'),
      ),
    );
  }
}
