// Notification Settings Screen
// FR-PIP1.24 - Notification Settings Screen
import 'package:flutter/material.dart';

class QuickCastNotificationSettingsScreen extends StatefulWidget {
  const QuickCastNotificationSettingsScreen({super.key});

  @override
  State<QuickCastNotificationSettingsScreen> createState() =>
      _QuickCastNotificationSettingsScreenState();
}

class _QuickCastNotificationSettingsScreenState
    extends State<QuickCastNotificationSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notification Settings')),
      body: const Center(child: Text('QuickCast Notification Settings Screen')),
    );
  }
}
