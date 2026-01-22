// Questora Language Settings Screen
// FR-PX1 - Questora Language Settings Screen
import 'package:flutter/material.dart';

class QuestoraLanguageSettingsScreen extends StatefulWidget {
  const QuestoraLanguageSettingsScreen({super.key});

  @override
  State<QuestoraLanguageSettingsScreen> createState() =>
      _QuestoraLanguageSettingsScreenState();
}

class _QuestoraLanguageSettingsScreenState
    extends State<QuestoraLanguageSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Language Settings')),
      body: const Center(child: Text('Questora Language Settings Screen')),
    );
  }
}
