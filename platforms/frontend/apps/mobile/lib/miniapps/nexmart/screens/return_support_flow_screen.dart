// Return Support Flow Screen
// FR-NEX1 - Return Support Flow Screen
import 'package:flutter/material.dart';

class NexMartReturnSupportFlowScreen extends StatefulWidget {
  const NexMartReturnSupportFlowScreen({super.key});

  @override
  State<NexMartReturnSupportFlowScreen> createState() =>
      _NexMartReturnSupportFlowScreenState();
}

class _NexMartReturnSupportFlowScreenState
    extends State<NexMartReturnSupportFlowScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Return Support Flow')),
      body: const Center(child: Text('NexMart Return Support Flow Screen')),
    );
  }
}
