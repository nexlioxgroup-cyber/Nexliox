// Liked Videos Screen
// FR-STR1.7 - Liked Videos Screen
import 'package:flutter/material.dart';

class StreamSphereLikedVideosScreen extends StatefulWidget {
  const StreamSphereLikedVideosScreen({super.key});

  @override
  State<StreamSphereLikedVideosScreen> createState() =>
      _StreamSphereLikedVideosScreenState();
}

class _StreamSphereLikedVideosScreenState
    extends State<StreamSphereLikedVideosScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Liked Videos')),
      body: const Center(child: Text('StreamSphere Liked Videos Screen')),
    );
  }
}
