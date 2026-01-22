// Playlist Editor Screen
// FR-STR1.17 - Playlist Editor Screen
import 'package:flutter/material.dart';

class StreamSpherePlaylistEditorScreen extends StatefulWidget {
  const StreamSpherePlaylistEditorScreen({super.key});

  @override
  State<StreamSpherePlaylistEditorScreen> createState() =>
      _StreamSpherePlaylistEditorScreenState();
}

class _StreamSpherePlaylistEditorScreenState
    extends State<StreamSpherePlaylistEditorScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Edit Playlist')),
      body: const Center(child: Text('StreamSphere Playlist Editor Screen')),
    );
  }
}
