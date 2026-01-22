// Saved for Later Screen
// FR-NEX1 - Saved for Later Screen
import 'package:flutter/material.dart';

class NexMartSavedForLaterScreen extends StatefulWidget {
  const NexMartSavedForLaterScreen({super.key});

  @override
  State<NexMartSavedForLaterScreen> createState() =>
      _NexMartSavedForLaterScreenState();
}

class _NexMartSavedForLaterScreenState
    extends State<NexMartSavedForLaterScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Saved for Later')),
      body: const Center(child: Text('NexMart Saved for Later Screen')),
    );
  }
}
