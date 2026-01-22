// Subscriptions Screen
// FR-NEX1 - Subscriptions Screen
import 'package:flutter/material.dart';

class NexMartSubscriptionsScreen extends StatefulWidget {
  const NexMartSubscriptionsScreen({super.key});

  @override
  State<NexMartSubscriptionsScreen> createState() =>
      _NexMartSubscriptionsScreenState();
}

class _NexMartSubscriptionsScreenState
    extends State<NexMartSubscriptionsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Subscriptions')),
      body: const Center(child: Text('NexMart Subscriptions Screen')),
    );
  }
}
