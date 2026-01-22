// Dispute Management Screen
// FR-VIS1.16 - Dispute Management Screen
import 'package:flutter/material.dart';

class VisionDeskDisputeManagementScreen extends StatefulWidget {
  const VisionDeskDisputeManagementScreen({super.key});

  @override
  State<VisionDeskDisputeManagementScreen> createState() =>
      _VisionDeskDisputeManagementScreenState();
}

class _VisionDeskDisputeManagementScreenState
    extends State<VisionDeskDisputeManagementScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Dispute Management'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Dispute Management Screen'),
      ),
    );
  }
}
