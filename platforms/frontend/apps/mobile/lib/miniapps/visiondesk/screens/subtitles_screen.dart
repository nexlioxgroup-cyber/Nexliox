// Subtitles Screen
// FR-VIS1.36 - Subtitles Screen
import 'package:flutter/material.dart';

class VisionDeskSubtitlesScreen extends StatefulWidget {
  const VisionDeskSubtitlesScreen({super.key});

  @override
  State<VisionDeskSubtitlesScreen> createState() =>
      _VisionDeskSubtitlesScreenState();
}

class _VisionDeskSubtitlesScreenState extends State<VisionDeskSubtitlesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Subtitles'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Subtitles Screen'),
      ),
    );
  }
}
