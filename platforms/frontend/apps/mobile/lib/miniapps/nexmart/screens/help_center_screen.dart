// Help Center Screen
// FR-NEX1 - Help Center Screen
import 'package:flutter/material.dart';

class NexMartHelpCenterScreen extends StatefulWidget {
  const NexMartHelpCenterScreen({super.key});

  @override
  State<NexMartHelpCenterScreen> createState() =>
      _NexMartHelpCenterScreenState();
}

class _NexMartHelpCenterScreenState extends State<NexMartHelpCenterScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Help Center')),
      body: const Center(child: Text('NexMart Help Center Screen')),
    );
  }
}
