// Video Editor Screen
// FR-PIX1 - Video Editor Screen
import 'package:flutter/material.dart';

class PixoraVideoEditorScreen extends StatefulWidget {
  const PixoraVideoEditorScreen({super.key});

  @override
  State<PixoraVideoEditorScreen> createState() =>
      _PixoraVideoEditorScreenState();
}

class _PixoraVideoEditorScreenState extends State<PixoraVideoEditorScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Video Editor')),
      body: const Center(child: Text('Pixora Video Editor Screen')),
    );
  }
}
