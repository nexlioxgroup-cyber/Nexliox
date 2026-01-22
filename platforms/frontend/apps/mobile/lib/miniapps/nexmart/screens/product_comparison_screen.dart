// Product Comparison Screen
// FR-NEX1 - Product Comparison Screen
import 'package:flutter/material.dart';

class NexMartProductComparisonScreen extends StatefulWidget {
  const NexMartProductComparisonScreen({super.key});

  @override
  State<NexMartProductComparisonScreen> createState() =>
      _NexMartProductComparisonScreenState();
}

class _NexMartProductComparisonScreenState
    extends State<NexMartProductComparisonScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Product Comparison')),
      body: const Center(child: Text('NexMart Product Comparison Screen')),
    );
  }
}
