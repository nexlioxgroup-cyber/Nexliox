// Trending Screen
// FR-STR1.11 - Trending Screen
import 'package:flutter/material.dart';

class StreamSphereTrendingScreen extends StatefulWidget {
  const StreamSphereTrendingScreen({super.key});

  @override
  State<StreamSphereTrendingScreen> createState() =>
      _StreamSphereTrendingScreenState();
}

class _StreamSphereTrendingScreenState
    extends State<StreamSphereTrendingScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Trending')),
      body: const Center(child: Text('StreamSphere Trending Screen')),
    );
  }
}
