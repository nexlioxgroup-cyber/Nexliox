// NexMart Fresh / Grocery Screen
// FR-NEX1 - NexMart Fresh / Grocery Screen
import 'package:flutter/material.dart';

class NexMartFreshScreen extends StatefulWidget {
  const NexMartFreshScreen({super.key});

  @override
  State<NexMartFreshScreen> createState() => _NexMartFreshScreenState();
}

class _NexMartFreshScreenState extends State<NexMartFreshScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('NexMart Fresh / Grocery')),
      body: const Center(child: Text('NexMart Fresh / Grocery Screen')),
    );
  }
}
