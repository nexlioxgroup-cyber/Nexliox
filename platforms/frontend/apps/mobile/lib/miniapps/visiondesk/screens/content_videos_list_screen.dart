// Content (Videos List) Screen
// FR-VIS1.2 - Content (Videos List) Screen
import 'package:flutter/material.dart';

class VisionDeskContentVideosListScreen extends StatefulWidget {
  const VisionDeskContentVideosListScreen({super.key});

  @override
  State<VisionDeskContentVideosListScreen> createState() =>
      _VisionDeskContentVideosListScreenState();
}

class _VisionDeskContentVideosListScreenState
    extends State<VisionDeskContentVideosListScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Videos')),
      body: const Center(
        child: Text('VisionDesk Content (Videos List) Screen'),
      ),
    );
  }
}
