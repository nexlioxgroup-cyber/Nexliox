// Notifications Screen
// FR-HIV8 - Notifications Screen
import 'package:flutter/material.dart';

class HiveSphereNotificationsScreen extends StatefulWidget {
  const HiveSphereNotificationsScreen({super.key});

  @override
  State<HiveSphereNotificationsScreen> createState() =>
      _HiveSphereNotificationsScreenState();
}

class _HiveSphereNotificationsScreenState
    extends State<HiveSphereNotificationsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: const Center(child: Text('HiveSphere Notifications Screen')),
    );
  }
}
