// Drafts Screen
// FR-PIX1 - Drafts Screen
import 'package:flutter/material.dart';

class PixoraDraftsScreen extends StatefulWidget {
  const PixoraDraftsScreen({super.key});

  @override
  State<PixoraDraftsScreen> createState() => _PixoraDraftsScreenState();
}

class _PixoraDraftsScreenState extends State<PixoraDraftsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Drafts')),
      body: const Center(child: Text('Pixora Drafts Screen')),
    );
  }
}
