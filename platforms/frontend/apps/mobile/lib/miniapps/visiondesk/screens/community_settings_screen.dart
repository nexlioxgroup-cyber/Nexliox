// Community Settings Screen
// FR-VIS1.10 - Community Settings Screen
import 'package:flutter/material.dart';

class VisionDeskCommunitySettingsScreen extends StatefulWidget {
  const VisionDeskCommunitySettingsScreen({super.key});

  @override
  State<VisionDeskCommunitySettingsScreen> createState() =>
      _VisionDeskCommunitySettingsScreenState();
}

class _VisionDeskCommunitySettingsScreenState
    extends State<VisionDeskCommunitySettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Community Settings'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Community Settings Screen'),
      ),
    );
  }
}
