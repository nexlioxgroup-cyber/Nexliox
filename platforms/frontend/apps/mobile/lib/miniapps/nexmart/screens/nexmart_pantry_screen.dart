// NexMart Pantry Screen
// FR-NEX1 - NexMart Pantry Screen
import 'package:flutter/material.dart';

class NexMartPantryScreen extends StatefulWidget {
  const NexMartPantryScreen({super.key});

  @override
  State<NexMartPantryScreen> createState() => _NexMartPantryScreenState();
}

class _NexMartPantryScreenState extends State<NexMartPantryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('NexMart Pantry')),
      body: const Center(child: Text('NexMart Pantry Screen')),
    );
  }
}
