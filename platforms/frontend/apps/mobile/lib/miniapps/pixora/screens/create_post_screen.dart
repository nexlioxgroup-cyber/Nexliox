// Create Post Screen
// FR-PIX1 - Create Post Screen
import 'package:flutter/material.dart';

class PixoraCreatePostScreen extends StatefulWidget {
  const PixoraCreatePostScreen({super.key});

  @override
  State<PixoraCreatePostScreen> createState() => _PixoraCreatePostScreenState();
}

class _PixoraCreatePostScreenState extends State<PixoraCreatePostScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Create Post')),
      body: const Center(child: Text('Pixora Create Post Screen')),
    );
  }
}
