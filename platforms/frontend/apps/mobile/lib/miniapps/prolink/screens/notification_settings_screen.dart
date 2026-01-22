// Notification Settings Screen
// FR-PRO1.49 - Notification Settings Screen
import 'package:flutter/material.dart';

class ProLinkNotificationSettingsScreen extends StatefulWidget {
  const ProLinkNotificationSettingsScreen({super.key});

  @override
  State<ProLinkNotificationSettingsScreen> createState() =>
      _ProLinkNotificationSettingsScreenState();
}

class _ProLinkNotificationSettingsScreenState
    extends State<ProLinkNotificationSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notification Settings')),
      body: const Center(child: Text('ProLink Notification Settings Screen')),
    );
  }
}
