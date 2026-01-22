// Questora Content Preferences Screen
// FR-PX1 - Questora Content Preferences Screen
import 'package:flutter/material.dart';

class QuestoraContentPreferencesScreen extends StatefulWidget {
  const QuestoraContentPreferencesScreen({super.key});

  @override
  State<QuestoraContentPreferencesScreen> createState() =>
      _QuestoraContentPreferencesScreenState();
}

class _QuestoraContentPreferencesScreenState
    extends State<QuestoraContentPreferencesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Content Preferences')),
      body: const Center(child: Text('Questora Content Preferences Screen')),
    );
  }
}
