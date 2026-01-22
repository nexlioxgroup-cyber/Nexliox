// NexMart Music Screen
// FR-NEX1 - NexMart Music Screen
import 'package:flutter/material.dart';

class NexMartMusicScreen extends StatefulWidget {
  const NexMartMusicScreen({super.key});

  @override
  State<NexMartMusicScreen> createState() => _NexMartMusicScreenState();
}

class _NexMartMusicScreenState extends State<NexMartMusicScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('NexMart Music')),
      body: const Center(child: Text('NexMart Music Screen')),
    );
  }
}
