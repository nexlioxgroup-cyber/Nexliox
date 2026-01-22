// Subtitles List Screen
// FR-VIS1.11 - Subtitles List Screen
import 'package:flutter/material.dart';

class VisionDeskSubtitlesListScreen extends StatefulWidget {
  const VisionDeskSubtitlesListScreen({super.key});

  @override
  State<VisionDeskSubtitlesListScreen> createState() =>
      _VisionDeskSubtitlesListScreenState();
}

class _VisionDeskSubtitlesListScreenState
    extends State<VisionDeskSubtitlesListScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Subtitles List'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Subtitles List Screen'),
      ),
    );
  }
}
