// Order Detail Page Screen
// FR-NEX1 - Order Detail Page Screen
import 'package:flutter/material.dart';

class NexMartOrderDetailScreen extends StatefulWidget {
  const NexMartOrderDetailScreen({super.key});

  @override
  State<NexMartOrderDetailScreen> createState() =>
      _NexMartOrderDetailScreenState();
}

class _NexMartOrderDetailScreenState extends State<NexMartOrderDetailScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Order Detail')),
      body: const Center(child: Text('NexMart Order Detail Page Screen')),
    );
  }
}
