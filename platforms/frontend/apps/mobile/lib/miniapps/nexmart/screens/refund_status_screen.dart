// Refund Status Screen
// FR-NEX1 - Refund Status Screen
import 'package:flutter/material.dart';

class NexMartRefundStatusScreen extends StatefulWidget {
  const NexMartRefundStatusScreen({super.key});

  @override
  State<NexMartRefundStatusScreen> createState() =>
      _NexMartRefundStatusScreenState();
}

class _NexMartRefundStatusScreenState extends State<NexMartRefundStatusScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Refund Status')),
      body: const Center(child: Text('NexMart Refund Status Screen')),
    );
  }
}
