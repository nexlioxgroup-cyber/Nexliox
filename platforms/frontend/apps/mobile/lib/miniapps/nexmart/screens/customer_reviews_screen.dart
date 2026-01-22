// Customer Reviews Screen
// FR-NEX1 - Customer Reviews Screen
import 'package:flutter/material.dart';

class NexMartCustomerReviewsScreen extends StatefulWidget {
  const NexMartCustomerReviewsScreen({super.key});

  @override
  State<NexMartCustomerReviewsScreen> createState() =>
      _NexMartCustomerReviewsScreenState();
}

class _NexMartCustomerReviewsScreenState
    extends State<NexMartCustomerReviewsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Customer Reviews')),
      body: const Center(child: Text('NexMart Customer Reviews Screen')),
    );
  }
}
