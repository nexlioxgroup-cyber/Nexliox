// Error/Restricted Features Page Screen
// FR-VIS1.30 - Error/Restricted Features Page Screen
import 'package:flutter/material.dart';

class VisionDeskErrorRestrictedFeaturesScreen extends StatefulWidget {
  const VisionDeskErrorRestrictedFeaturesScreen({super.key});

  @override
  State<VisionDeskErrorRestrictedFeaturesScreen> createState() =>
      _VisionDeskErrorRestrictedFeaturesScreenState();
}

class _VisionDeskErrorRestrictedFeaturesScreenState
    extends State<VisionDeskErrorRestrictedFeaturesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Error/Restricted Features'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Error/Restricted Features Page Screen'),
      ),
    );
  }
}
