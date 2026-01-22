// Notifications Screen
// FR-PIX1 - Notifications Screen
import 'package:flutter/material.dart';

class PixoraNotificationsScreen extends StatefulWidget {
  const PixoraNotificationsScreen({super.key});

  @override
  State<PixoraNotificationsScreen> createState() =>
      _PixoraNotificationsScreenState();
}

class _PixoraNotificationsScreenState extends State<PixoraNotificationsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: const Center(child: Text('Pixora Notifications Screen')),
    );
  }
}
