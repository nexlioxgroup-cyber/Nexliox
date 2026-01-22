// Comments Screen
// FR-VIS1.35 - Comments Screen
import 'package:flutter/material.dart';

class VisionDeskCommentsScreen extends StatefulWidget {
  const VisionDeskCommentsScreen({super.key});

  @override
  State<VisionDeskCommentsScreen> createState() =>
      _VisionDeskCommentsScreenState();
}

class _VisionDeskCommentsScreenState extends State<VisionDeskCommentsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Comments'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Comments Screen'),
      ),
    );
  }
}
