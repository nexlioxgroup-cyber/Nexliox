// Playlist View Screen
// FR-STR1.16 - Playlist View Screen
import 'package:flutter/material.dart';

class StreamSpherePlaylistViewScreen extends StatefulWidget {
  const StreamSpherePlaylistViewScreen({super.key});

  @override
  State<StreamSpherePlaylistViewScreen> createState() =>
      _StreamSpherePlaylistViewScreenState();
}

class _StreamSpherePlaylistViewScreenState
    extends State<StreamSpherePlaylistViewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Playlist')),
      body: const Center(child: Text('StreamSphere Playlist View Screen')),
    );
  }
}
