// Dashboard Screen
// FR-VIS1.1 - Dashboard Screen
import 'package:flutter/material.dart';

class VisionDeskDashboardScreen extends StatefulWidget {
  const VisionDeskDashboardScreen({super.key});

  @override
  State<VisionDeskDashboardScreen> createState() =>
      _VisionDeskDashboardScreenState();
}

class _VisionDeskDashboardScreenState extends State<VisionDeskDashboardScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('VisionDesk Dashboard')),
      body: const Center(child: Text('VisionDesk Dashboard Screen')),
    );
  }
}
