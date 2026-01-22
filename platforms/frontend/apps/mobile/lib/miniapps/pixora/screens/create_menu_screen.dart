// Create (+) Menu Screen
// FR-PIX1 - Create (+) Menu Screen
import 'package:flutter/material.dart';

class PixoraCreateMenuScreen extends StatefulWidget {
  const PixoraCreateMenuScreen({super.key});

  @override
  State<PixoraCreateMenuScreen> createState() => _PixoraCreateMenuScreenState();
}

class _PixoraCreateMenuScreenState extends State<PixoraCreateMenuScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Create')),
      body: const Center(child: Text('Pixora Create (+) Menu Screen')),
    );
  }
}
