// Payment Settings Screen
// FR-VIS1.28 - Payment Settings Screen
import 'package:flutter/material.dart';

class VisionDeskPaymentSettingsScreen extends StatefulWidget {
  const VisionDeskPaymentSettingsScreen({super.key});

  @override
  State<VisionDeskPaymentSettingsScreen> createState() =>
      _VisionDeskPaymentSettingsScreenState();
}

class _VisionDeskPaymentSettingsScreenState
    extends State<VisionDeskPaymentSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Payment Settings'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Payment Settings Screen'),
      ),
    );
  }
}
