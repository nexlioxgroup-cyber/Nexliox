// Notification Settings Screen
// FR-PIX1 - Notification Settings Screen
import 'package:flutter/material.dart';

class PixoraNotificationSettingsScreen extends StatefulWidget {
  const PixoraNotificationSettingsScreen({super.key});

  @override
  State<PixoraNotificationSettingsScreen> createState() =>
      _PixoraNotificationSettingsScreenState();
}

class _PixoraNotificationSettingsScreenState
    extends State<PixoraNotificationSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notification Settings')),
      body: const Center(child: Text('Pixora Notification Settings Screen')),
    );
  }
}
