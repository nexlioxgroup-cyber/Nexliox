// Miniplayer Screen
// FR-STR1.18 - Miniplayer Screen
import 'package:flutter/material.dart';

class StreamSphereMiniplayerScreen extends StatefulWidget {
  const StreamSphereMiniplayerScreen({super.key});

  @override
  State<StreamSphereMiniplayerScreen> createState() =>
      _StreamSphereMiniplayerScreenState();
}

class _StreamSphereMiniplayerScreenState
    extends State<StreamSphereMiniplayerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Miniplayer')),
      body: const Center(child: Text('StreamSphere Miniplayer Screen')),
    );
  }
}
