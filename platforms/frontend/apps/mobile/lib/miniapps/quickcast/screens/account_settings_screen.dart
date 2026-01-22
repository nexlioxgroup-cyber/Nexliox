// Account Settings Screen
// FR-PIP1.22 - Account Settings Screen
import 'package:flutter/material.dart';

class QuickCastAccountSettingsScreen extends StatefulWidget {
  const QuickCastAccountSettingsScreen({super.key});

  @override
  State<QuickCastAccountSettingsScreen> createState() =>
      _QuickCastAccountSettingsScreenState();
}

class _QuickCastAccountSettingsScreenState
    extends State<QuickCastAccountSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Account Settings')),
      body: const Center(child: Text('QuickCast Account Settings Screen')),
    );
  }
}
