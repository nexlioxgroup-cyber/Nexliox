// Tasks & Alerts Screen
// FR-VIS1.26 - Tasks & Alerts Screen
import 'package:flutter/material.dart';

class VisionDeskTasksAlertsScreen extends StatefulWidget {
  const VisionDeskTasksAlertsScreen({super.key});

  @override
  State<VisionDeskTasksAlertsScreen> createState() =>
      _VisionDeskTasksAlertsScreenState();
}

class _VisionDeskTasksAlertsScreenState
    extends State<VisionDeskTasksAlertsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Tasks & Alerts'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Tasks & Alerts Screen'),
      ),
    );
  }
}
