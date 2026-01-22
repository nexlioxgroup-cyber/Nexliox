// Posts (Community) Screen
// FR-VIS1.5 - Posts (Community) Screen
import 'package:flutter/material.dart';

class VisionDeskPostsCommunityScreen extends StatefulWidget {
  const VisionDeskPostsCommunityScreen({super.key});

  @override
  State<VisionDeskPostsCommunityScreen> createState() =>
      _VisionDeskPostsCommunityScreenState();
}

class _VisionDeskPostsCommunityScreenState
    extends State<VisionDeskPostsCommunityScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Community Posts')),
      body: const Center(child: Text('VisionDesk Posts (Community) Screen')),
    );
  }
}
