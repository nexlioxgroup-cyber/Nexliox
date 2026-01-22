// Job Alerts Screen
// FR-PRO1.30 - Job Alerts Screen
import 'package:flutter/material.dart';

class ProLinkJobAlertsScreen extends StatefulWidget {
  const ProLinkJobAlertsScreen({super.key});

  @override
  State<ProLinkJobAlertsScreen> createState() => _ProLinkJobAlertsScreenState();
}

class _ProLinkJobAlertsScreenState extends State<ProLinkJobAlertsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Job Alerts')),
      body: const Center(child: Text('ProLink Job Alerts Screen')),
    );
  }
}
