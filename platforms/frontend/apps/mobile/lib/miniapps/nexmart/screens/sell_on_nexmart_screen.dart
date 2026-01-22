// Sell on NexMart Screen
// FR-NEX1 - Sell on NexMart Screen
import 'package:flutter/material.dart';

class NexMartSellOnNexMartScreen extends StatefulWidget {
  const NexMartSellOnNexMartScreen({super.key});

  @override
  State<NexMartSellOnNexMartScreen> createState() =>
      _NexMartSellOnNexMartScreenState();
}

class _NexMartSellOnNexMartScreenState
    extends State<NexMartSellOnNexMartScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Sell on NexMart')),
      body: const Center(child: Text('NexMart Sell on NexMart Screen')),
    );
  }
}
