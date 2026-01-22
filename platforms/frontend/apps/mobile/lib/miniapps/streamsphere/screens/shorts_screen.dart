// Shorts Screen
// FR-STR1.2 - Shorts Screen
import 'package:flutter/material.dart';

class StreamSphereShortsScreen extends StatefulWidget {
  const StreamSphereShortsScreen({super.key});

  @override
  State<StreamSphereShortsScreen> createState() =>
      _StreamSphereShortsScreenState();
}

class _StreamSphereShortsScreenState extends State<StreamSphereShortsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Shorts')),
      body: const Center(child: Text('StreamSphere Shorts Screen')),
    );
  }
}
