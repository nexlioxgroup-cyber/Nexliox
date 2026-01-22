// Questora Security Settings Screen
// FR-PX1 - Questora Security Settings Screen
import 'package:flutter/material.dart';

class QuestoraSecuritySettingsScreen extends StatefulWidget {
  const QuestoraSecuritySettingsScreen({super.key});

  @override
  State<QuestoraSecuritySettingsScreen> createState() =>
      _QuestoraSecuritySettingsScreenState();
}

class _QuestoraSecuritySettingsScreenState
    extends State<QuestoraSecuritySettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Security Settings')),
      body: const Center(child: Text('Questora Security Settings Screen')),
    );
  }
}
