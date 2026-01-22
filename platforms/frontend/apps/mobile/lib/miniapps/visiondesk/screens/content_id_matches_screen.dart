// Content ID Matches Screen
// FR-VIS1.15 - Content ID Matches Screen
import 'package:flutter/material.dart';

class VisionDeskContentIdMatchesScreen extends StatefulWidget {
  const VisionDeskContentIdMatchesScreen({super.key});

  @override
  State<VisionDeskContentIdMatchesScreen> createState() =>
      _VisionDeskContentIdMatchesScreenState();
}

class _VisionDeskContentIdMatchesScreenState
    extends State<VisionDeskContentIdMatchesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Content ID Matches'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Content ID Matches Screen'),
      ),
    );
  }
}
