// Channel Customization Screen
// FR-VIS1.19 - Channel Customization Screen
import 'package:flutter/material.dart';

class VisionDeskChannelCustomizationScreen extends StatefulWidget {
  const VisionDeskChannelCustomizationScreen({super.key});

  @override
  State<VisionDeskChannelCustomizationScreen> createState() =>
      _VisionDeskChannelCustomizationScreenState();
}

class _VisionDeskChannelCustomizationScreenState
    extends State<VisionDeskChannelCustomizationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Channel Customization'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Channel Customization Screen'),
      ),
    );
  }
}
