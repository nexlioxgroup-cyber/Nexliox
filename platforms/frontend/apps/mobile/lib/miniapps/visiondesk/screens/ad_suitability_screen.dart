// Ad Suitability Screen
// FR-VIS1.18 - Ad Suitability Screen
import 'package:flutter/material.dart';

class VisionDeskAdSuitabilityScreen extends StatefulWidget {
  const VisionDeskAdSuitabilityScreen({super.key});

  @override
  State<VisionDeskAdSuitabilityScreen> createState() =>
      _VisionDeskAdSuitabilityScreenState();
}

class _VisionDeskAdSuitabilityScreenState
    extends State<VisionDeskAdSuitabilityScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Ad Suitability'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Ad Suitability Screen'),
      ),
    );
  }
}
