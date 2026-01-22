// Search Screen
// FR-HIV6 - Search Screen
import 'package:flutter/material.dart';

class HiveSphereSearchScreen extends StatefulWidget {
  const HiveSphereSearchScreen({super.key});

  @override
  State<HiveSphereSearchScreen> createState() => _HiveSphereSearchScreenState();
}

class _HiveSphereSearchScreenState extends State<HiveSphereSearchScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search')),
      body: const Center(child: Text('HiveSphere Search Screen')),
    );
  }
}
