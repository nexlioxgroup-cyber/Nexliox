// Contact Customer Service Screen
// FR-NEX1 - Contact Customer Service Screen
import 'package:flutter/material.dart';

class NexMartContactCustomerServiceScreen extends StatefulWidget {
  const NexMartContactCustomerServiceScreen({super.key});

  @override
  State<NexMartContactCustomerServiceScreen> createState() =>
      _NexMartContactCustomerServiceScreenState();
}

class _NexMartContactCustomerServiceScreenState
    extends State<NexMartContactCustomerServiceScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Contact Customer Service')),
      body: const Center(
        child: Text('NexMart Contact Customer Service Screen'),
      ),
    );
  }
}
