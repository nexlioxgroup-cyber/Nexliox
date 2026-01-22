// Job Application Flow Screen
// FR-PRO1.28 - Job Application Flow Screen
import 'package:flutter/material.dart';

class ProLinkJobApplicationFlowScreen extends StatefulWidget {
  const ProLinkJobApplicationFlowScreen({super.key});

  @override
  State<ProLinkJobApplicationFlowScreen> createState() =>
      _ProLinkJobApplicationFlowScreenState();
}

class _ProLinkJobApplicationFlowScreenState
    extends State<ProLinkJobApplicationFlowScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Job Application')),
      body: const Center(child: Text('ProLink Job Application Flow Screen')),
    );
  }
}
