// NexMart Prime Video Screen
// FR-NEX1 - NexMart Prime Video Screen
import 'package:flutter/material.dart';

class NexMartPrimeVideoScreen extends StatefulWidget {
  const NexMartPrimeVideoScreen({super.key});

  @override
  State<NexMartPrimeVideoScreen> createState() =>
      _NexMartPrimeVideoScreenState();
}

class _NexMartPrimeVideoScreenState extends State<NexMartPrimeVideoScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('NexMart Prime Video')),
      body: const Center(child: Text('NexMart Prime Video Screen')),
    );
  }
}
