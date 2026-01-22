// Prime Hub Screen
// FR-NEX1 - Prime Hub Screen
import 'package:flutter/material.dart';

class NexMartPrimeHubScreen extends StatefulWidget {
  const NexMartPrimeHubScreen({super.key});

  @override
  State<NexMartPrimeHubScreen> createState() => _NexMartPrimeHubScreenState();
}

class _NexMartPrimeHubScreenState extends State<NexMartPrimeHubScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Prime Hub')),
      body: const Center(child: Text('NexMart Prime Hub Screen')),
    );
  }
}
