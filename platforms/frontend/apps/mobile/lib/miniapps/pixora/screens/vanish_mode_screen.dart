// Vanish Mode Screen
// FR-PIX1 - Vanish Mode Screen
import 'package:flutter/material.dart';

class PixoraVanishModeScreen extends StatefulWidget {
  const PixoraVanishModeScreen({super.key});

  @override
  State<PixoraVanishModeScreen> createState() => _PixoraVanishModeScreenState();
}

class _PixoraVanishModeScreenState extends State<PixoraVanishModeScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Vanish Mode')),
      body: const Center(child: Text('Pixora Vanish Mode Screen')),
    );
  }
}
