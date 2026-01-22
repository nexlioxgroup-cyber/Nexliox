// Registry Screen
// FR-NEX1 - Registry Screen
import 'package:flutter/material.dart';

class NexMartRegistryScreen extends StatefulWidget {
  const NexMartRegistryScreen({super.key});

  @override
  State<NexMartRegistryScreen> createState() => _NexMartRegistryScreenState();
}

class _NexMartRegistryScreenState extends State<NexMartRegistryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Registry')),
      body: const Center(child: Text('NexMart Registry Screen')),
    );
  }
}
