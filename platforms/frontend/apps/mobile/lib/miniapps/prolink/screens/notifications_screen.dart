// Notifications Screen
// FR-PRO1.5 - Notifications Screen
import 'package:flutter/material.dart';

class ProLinkNotificationsScreen extends StatefulWidget {
  const ProLinkNotificationsScreen({super.key});

  @override
  State<ProLinkNotificationsScreen> createState() =>
      _ProLinkNotificationsScreenState();
}

class _ProLinkNotificationsScreenState
    extends State<ProLinkNotificationsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: const Center(child: Text('ProLink Notifications Screen')),
    );
  }
}
