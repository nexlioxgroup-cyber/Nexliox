// Questora Settings Screen
// FR-PX1 - Questora Settings Screen
import 'package:flutter/material.dart';

class QuestoraSettingsScreen extends StatefulWidget {
  const QuestoraSettingsScreen({super.key});

  @override
  State<QuestoraSettingsScreen> createState() => _QuestoraSettingsScreenState();
}

class _QuestoraSettingsScreenState extends State<QuestoraSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Settings')),
      body: const Center(child: Text('Questora Settings Screen')),
    );
  }
}
