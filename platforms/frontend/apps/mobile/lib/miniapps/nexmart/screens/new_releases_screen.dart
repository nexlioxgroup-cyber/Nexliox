// New Releases Screen
// FR-NEX1 - New Releases Screen
import 'package:flutter/material.dart';

class NexMartNewReleasesScreen extends StatefulWidget {
  const NexMartNewReleasesScreen({super.key});

  @override
  State<NexMartNewReleasesScreen> createState() =>
      _NexMartNewReleasesScreenState();
}

class _NexMartNewReleasesScreenState extends State<NexMartNewReleasesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('New Releases')),
      body: const Center(child: Text('NexMart New Releases Screen')),
    );
  }
}
