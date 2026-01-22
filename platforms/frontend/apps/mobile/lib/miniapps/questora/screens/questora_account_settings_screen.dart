// Questora Account Settings Screen
// FR-PX1 - Questora Account Settings Screen
import 'package:flutter/material.dart';

class QuestoraAccountSettingsScreen extends StatefulWidget {
  const QuestoraAccountSettingsScreen({super.key});

  @override
  State<QuestoraAccountSettingsScreen> createState() =>
      _QuestoraAccountSettingsScreenState();
}

class _QuestoraAccountSettingsScreenState
    extends State<QuestoraAccountSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Account Settings')),
      body: const Center(child: Text('Questora Account Settings Screen')),
    );
  }
}
