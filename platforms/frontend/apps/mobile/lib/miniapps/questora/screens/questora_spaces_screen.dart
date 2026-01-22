// Questora Spaces Screen
// FR-PX1 - Questora Spaces Screen
import 'package:flutter/material.dart';

class QuestoraSpacesScreen extends StatefulWidget {
  const QuestoraSpacesScreen({super.key});

  @override
  State<QuestoraSpacesScreen> createState() => _QuestoraSpacesScreenState();
}

class _QuestoraSpacesScreenState extends State<QuestoraSpacesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Spaces')),
      body: const Center(child: Text('Questora Spaces Screen')),
    );
  }
}
