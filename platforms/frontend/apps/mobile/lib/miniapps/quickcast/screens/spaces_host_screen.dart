// Spaces (Host View) Screen
// FR-PIP1.16 - Spaces (Host View) Screen
import 'package:flutter/material.dart';

class QuickCastSpacesHostScreen extends StatefulWidget {
  const QuickCastSpacesHostScreen({super.key});

  @override
  State<QuickCastSpacesHostScreen> createState() =>
      _QuickCastSpacesHostScreenState();
}

class _QuickCastSpacesHostScreenState extends State<QuickCastSpacesHostScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Spaces - Host')),
      body: const Center(child: Text('QuickCast Spaces (Host View) Screen')),
    );
  }
}
