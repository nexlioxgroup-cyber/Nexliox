// Basic Info Screen
// FR-VIS1.21 - Basic Info Screen
import 'package:flutter/material.dart';

class VisionDeskBasicInfoScreen extends StatefulWidget {
  const VisionDeskBasicInfoScreen({super.key});

  @override
  State<VisionDeskBasicInfoScreen> createState() =>
      _VisionDeskBasicInfoScreenState();
}

class _VisionDeskBasicInfoScreenState extends State<VisionDeskBasicInfoScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Basic Info'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Basic Info Screen'),
      ),
    );
  }
}
