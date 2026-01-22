// Save / Collections Screen
// FR-PIX1 - Save / Collections Screen
import 'package:flutter/material.dart';

class PixoraSaveCollectionsScreen extends StatefulWidget {
  const PixoraSaveCollectionsScreen({super.key});

  @override
  State<PixoraSaveCollectionsScreen> createState() =>
      _PixoraSaveCollectionsScreenState();
}

class _PixoraSaveCollectionsScreenState
    extends State<PixoraSaveCollectionsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Save / Collections')),
      body: const Center(child: Text('Pixora Save / Collections Screen')),
    );
  }
}
