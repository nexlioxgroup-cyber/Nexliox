// Explore Screen
// FR-HIV1.4 - Explore Screen
import 'package:flutter/material.dart';

class HiveSphereExploreScreen extends StatefulWidget {
  const HiveSphereExploreScreen({super.key});

  @override
  State<HiveSphereExploreScreen> createState() =>
      _HiveSphereExploreScreenState();
}

class _HiveSphereExploreScreenState extends State<HiveSphereExploreScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Explore')),
      body: const Center(child: Text('HiveSphere Explore Screen')),
    );
  }
}
