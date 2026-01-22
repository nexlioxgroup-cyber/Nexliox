// Playlists Screen
// FR-VIS1.32 - Playlists Screen
import 'package:flutter/material.dart';

class VisionDeskPlaylistsScreen extends StatefulWidget {
  const VisionDeskPlaylistsScreen({super.key});

  @override
  State<VisionDeskPlaylistsScreen> createState() =>
      _VisionDeskPlaylistsScreenState();
}

class _VisionDeskPlaylistsScreenState extends State<VisionDeskPlaylistsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Playlists'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Playlists Screen'),
      ),
    );
  }
}
