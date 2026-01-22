// Return / Replace Item Screen
// FR-NEX1 - Return / Replace Item Screen
import 'package:flutter/material.dart';

class NexMartReturnReplaceItemScreen extends StatefulWidget {
  const NexMartReturnReplaceItemScreen({super.key});

  @override
  State<NexMartReturnReplaceItemScreen> createState() =>
      _NexMartReturnReplaceItemScreenState();
}

class _NexMartReturnReplaceItemScreenState
    extends State<NexMartReturnReplaceItemScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Return / Replace Item')),
      body: const Center(child: Text('NexMart Return / Replace Item Screen')),
    );
  }
}
