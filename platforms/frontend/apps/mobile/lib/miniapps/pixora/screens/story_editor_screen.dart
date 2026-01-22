// Story Editor Screen
// FR-PIX1 - Story Editor Screen
import 'package:flutter/material.dart';

class PixoraStoryEditorScreen extends StatefulWidget {
  const PixoraStoryEditorScreen({super.key});

  @override
  State<PixoraStoryEditorScreen> createState() =>
      _PixoraStoryEditorScreenState();
}

class _PixoraStoryEditorScreenState extends State<PixoraStoryEditorScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Story Editor')),
      body: const Center(child: Text('Pixora Story Editor Screen')),
    );
  }
}
