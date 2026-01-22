// Stories Viewer Screen
// FR-PIX1 - Stories Viewer Screen
import 'package:flutter/material.dart';

class PixoraStoriesViewerScreen extends StatefulWidget {
  const PixoraStoriesViewerScreen({super.key});

  @override
  State<PixoraStoriesViewerScreen> createState() =>
      _PixoraStoriesViewerScreenState();
}

class _PixoraStoriesViewerScreenState extends State<PixoraStoriesViewerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Stories Viewer')),
      body: const Center(child: Text('Pixora Stories Viewer Screen')),
    );
  }
}
