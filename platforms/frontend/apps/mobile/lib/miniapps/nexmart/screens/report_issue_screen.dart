// Report an Issue Screen
// FR-NEX1 - Report an Issue Screen
import 'package:flutter/material.dart';

class NexMartReportIssueScreen extends StatefulWidget {
  const NexMartReportIssueScreen({super.key});

  @override
  State<NexMartReportIssueScreen> createState() =>
      _NexMartReportIssueScreenState();
}

class _NexMartReportIssueScreenState extends State<NexMartReportIssueScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Report an Issue')),
      body: const Center(child: Text('NexMart Report an Issue Screen')),
    );
  }
}
