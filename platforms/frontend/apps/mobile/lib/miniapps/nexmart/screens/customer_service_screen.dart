// Customer Service Screen
// FR-NEX1 - Customer Service Screen
import 'package:flutter/material.dart';

class NexMartCustomerServiceScreen extends StatefulWidget {
  const NexMartCustomerServiceScreen({super.key});

  @override
  State<NexMartCustomerServiceScreen> createState() =>
      _NexMartCustomerServiceScreenState();
}

class _NexMartCustomerServiceScreenState
    extends State<NexMartCustomerServiceScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Customer Service')),
      body: const Center(child: Text('NexMart Customer Service Screen')),
    );
  }
}
