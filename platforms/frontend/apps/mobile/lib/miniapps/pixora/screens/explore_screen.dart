// Explore Screen
// FR-PIX1 - Explore Screen
import 'package:flutter/material.dart';

class PixoraExploreScreen extends StatefulWidget {
  const PixoraExploreScreen({super.key});

  @override
  State<PixoraExploreScreen> createState() => _PixoraExploreScreenState();
}

class _PixoraExploreScreenState extends State<PixoraExploreScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Explore')),
      body: const Center(child: Text('Pixora Explore Screen')),
    );
  }
}
