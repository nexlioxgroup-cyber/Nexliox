// Seller Information Screen
// FR-NEX1 - Seller Information Screen
import 'package:flutter/material.dart';

class NexMartSellerInformationScreen extends StatefulWidget {
  const NexMartSellerInformationScreen({super.key});

  @override
  State<NexMartSellerInformationScreen> createState() =>
      _NexMartSellerInformationScreenState();
}

class _NexMartSellerInformationScreenState
    extends State<NexMartSellerInformationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Seller Information')),
      body: const Center(child: Text('NexMart Seller Information Screen')),
    );
  }
}
