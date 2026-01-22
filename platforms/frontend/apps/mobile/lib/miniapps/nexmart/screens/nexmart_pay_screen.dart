// NexMart Pay Screen
// FR-NEX1 - NexMart Pay Screen
import 'package:flutter/material.dart';

class NexMartPayScreen extends StatefulWidget {
  const NexMartPayScreen({super.key});

  @override
  State<NexMartPayScreen> createState() => _NexMartPayScreenState();
}

class _NexMartPayScreenState extends State<NexMartPayScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('NexMart Pay')),
      body: const Center(child: Text('NexMart Pay Screen')),
    );
  }
}
