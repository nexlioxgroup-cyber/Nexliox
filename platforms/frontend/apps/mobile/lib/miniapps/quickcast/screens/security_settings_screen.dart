// Security Settings Screen
// FR-PIP1.25 - Security Settings Screen
import 'package:flutter/material.dart';

class QuickCastSecuritySettingsScreen extends StatefulWidget {
  const QuickCastSecuritySettingsScreen({super.key});

  @override
  State<QuickCastSecuritySettingsScreen> createState() =>
      _QuickCastSecuritySettingsScreenState();
}

class _QuickCastSecuritySettingsScreenState
    extends State<QuickCastSecuritySettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Security Settings')),
      body: const Center(child: Text('QuickCast Security Settings Screen')),
    );
  }
}
