// Add/Edit Subtitles Screen
// FR-VIS1.12 - Add/Edit Subtitles Screen
import 'package:flutter/material.dart';

class VisionDeskAddEditSubtitlesScreen extends StatefulWidget {
  const VisionDeskAddEditSubtitlesScreen({super.key});

  @override
  State<VisionDeskAddEditSubtitlesScreen> createState() =>
      _VisionDeskAddEditSubtitlesScreenState();
}

class _VisionDeskAddEditSubtitlesScreenState
    extends State<VisionDeskAddEditSubtitlesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Add/Edit Subtitles'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Add/Edit Subtitles Screen'),
      ),
    );
  }
}
