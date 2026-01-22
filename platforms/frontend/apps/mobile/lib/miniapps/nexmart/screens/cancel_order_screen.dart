// Cancel Order Screen
// FR-NEX1 - Cancel Order Screen
import 'package:flutter/material.dart';

class NexMartCancelOrderScreen extends StatefulWidget {
  const NexMartCancelOrderScreen({super.key});

  @override
  State<NexMartCancelOrderScreen> createState() =>
      _NexMartCancelOrderScreenState();
}

class _NexMartCancelOrderScreenState extends State<NexMartCancelOrderScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Cancel Order')),
      body: const Center(child: Text('NexMart Cancel Order Screen')),
    );
  }
}
