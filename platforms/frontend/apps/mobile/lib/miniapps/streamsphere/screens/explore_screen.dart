// Explore Screen
// FR-STR1.10 - Explore Screen
import 'package:flutter/material.dart';

class StreamSphereExploreScreen extends StatefulWidget {
  const StreamSphereExploreScreen({super.key});

  @override
  State<StreamSphereExploreScreen> createState() =>
      _StreamSphereExploreScreenState();
}

class _StreamSphereExploreScreenState extends State<StreamSphereExploreScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Explore')),
      body: const Center(child: Text('StreamSphere Explore Screen')),
    );
  }
}
