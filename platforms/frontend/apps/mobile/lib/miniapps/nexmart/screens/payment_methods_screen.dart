// Payment Methods Screen
// FR-NEX1 - Payment Methods Screen
import 'package:flutter/material.dart';

class NexMartPaymentMethodsScreen extends StatefulWidget {
  const NexMartPaymentMethodsScreen({super.key});

  @override
  State<NexMartPaymentMethodsScreen> createState() =>
      _NexMartPaymentMethodsScreenState();
}

class _NexMartPaymentMethodsScreenState
    extends State<NexMartPaymentMethodsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Payment Methods')),
      body: const Center(child: Text('NexMart Payment Methods Screen')),
    );
  }
}
