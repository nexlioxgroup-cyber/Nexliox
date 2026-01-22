// Deals & Today's Deals Screen
// FR-NEX1 - Deals & Today's Deals Screen
import 'package:flutter/material.dart';

class NexMartDealsScreen extends StatefulWidget {
  const NexMartDealsScreen({super.key});

  @override
  State<NexMartDealsScreen> createState() => _NexMartDealsScreenState();
}

class _NexMartDealsScreenState extends State<NexMartDealsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Deals & Today\'s Deals')),
      body: const Center(child: Text('NexMart Deals & Today\'s Deals Screen')),
    );
  }
}
