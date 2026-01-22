// Addresses Screen
// FR-NEX1 - Addresses Screen
import 'package:flutter/material.dart';

class NexMartAddressesScreen extends StatefulWidget {
  const NexMartAddressesScreen({super.key});

  @override
  State<NexMartAddressesScreen> createState() => _NexMartAddressesScreenState();
}

class _NexMartAddressesScreenState extends State<NexMartAddressesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Addresses')),
      body: const Center(child: Text('NexMart Addresses Screen')),
    );
  }
}
