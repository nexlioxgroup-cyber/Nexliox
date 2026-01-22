// Shorts Screen
// FR-VIS1.3 - Shorts Screen
import 'package:flutter/material.dart';

class VisionDeskShortsScreen extends StatefulWidget {
  const VisionDeskShortsScreen({super.key});

  @override
  State<VisionDeskShortsScreen> createState() => _VisionDeskShortsScreenState();
}

class _VisionDeskShortsScreenState extends State<VisionDeskShortsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Shorts')),
      body: const Center(child: Text('VisionDesk Shorts Screen')),
    );
  }
}
