// Questora Notification Settings Screen
// FR-PX1 - Questora Notification Settings Screen
import 'package:flutter/material.dart';

class QuestoraNotificationSettingsScreen extends StatefulWidget {
  const QuestoraNotificationSettingsScreen({super.key});

  @override
  State<QuestoraNotificationSettingsScreen> createState() =>
      _QuestoraNotificationSettingsScreenState();
}

class _QuestoraNotificationSettingsScreenState
    extends State<QuestoraNotificationSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notification Settings')),
      body: const Center(child: Text('Questora Notification Settings Screen')),
    );
  }
}
