// Photo Editor Screen
// FR-PIX1 - Photo Editor Screen
import 'package:flutter/material.dart';

class PixoraPhotoEditorScreen extends StatefulWidget {
  const PixoraPhotoEditorScreen({super.key});

  @override
  State<PixoraPhotoEditorScreen> createState() =>
      _PixoraPhotoEditorScreenState();
}

class _PixoraPhotoEditorScreenState extends State<PixoraPhotoEditorScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Photo Editor')),
      body: const Center(child: Text('Pixora Photo Editor Screen')),
    );
  }
}
