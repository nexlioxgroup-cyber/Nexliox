// Reel Editor Screen
// FR-PIX1 - Reel Editor Screen
import 'package:flutter/material.dart';

class PixoraReelEditorScreen extends StatefulWidget {
  const PixoraReelEditorScreen({super.key});

  @override
  State<PixoraReelEditorScreen> createState() => _PixoraReelEditorScreenState();
}

class _PixoraReelEditorScreenState extends State<PixoraReelEditorScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Reel Editor')),
      body: const Center(child: Text('Pixora Reel Editor Screen')),
    );
  }
}
