// Report Center Screen
// FR-PRO1.56 - Report Center Screen
import 'package:flutter/material.dart';

class ProLinkReportCenterScreen extends StatefulWidget {
  const ProLinkReportCenterScreen({super.key});

  @override
  State<ProLinkReportCenterScreen> createState() =>
      _ProLinkReportCenterScreenState();
}

class _ProLinkReportCenterScreenState extends State<ProLinkReportCenterScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Report Center')),
      body: const Center(child: Text('ProLink Report Center Screen')),
    );
  }
}
