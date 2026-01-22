// Reels Viewer Screen
// FR-PIX1 - Reels Viewer Screen
import 'package:flutter/material.dart';

class PixoraReelsViewerScreen extends StatefulWidget {
  const PixoraReelsViewerScreen({super.key});

  @override
  State<PixoraReelsViewerScreen> createState() =>
      _PixoraReelsViewerScreenState();
}

class _PixoraReelsViewerScreenState extends State<PixoraReelsViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reels Viewer')),
      body: const Center(child: Text('Pixora Reels Viewer Screen')),
    );
  }
}
