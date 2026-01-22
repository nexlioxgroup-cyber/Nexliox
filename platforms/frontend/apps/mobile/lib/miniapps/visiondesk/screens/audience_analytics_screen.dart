// Audience Analytics Screen
// FR-VIS1.3 - Audience Analytics Screen
import 'package:flutter/material.dart';

class VisionDeskAudienceAnalyticsScreen extends StatefulWidget {
  const VisionDeskAudienceAnalyticsScreen({super.key});

  @override
  State<VisionDeskAudienceAnalyticsScreen> createState() =>
      _VisionDeskAudienceAnalyticsScreenState();
}

class _VisionDeskAudienceAnalyticsScreenState
    extends State<VisionDeskAudienceAnalyticsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Audience Analytics'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Audience Analytics Screen'),
      ),
    );
  }
}
