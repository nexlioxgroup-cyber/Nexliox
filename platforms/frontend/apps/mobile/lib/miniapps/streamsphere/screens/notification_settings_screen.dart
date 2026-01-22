// Notification Settings Screen
// FR-STR1.31 - Notification Settings Screen
import 'package:flutter/material.dart';

class StreamSphereNotificationSettingsScreen extends StatefulWidget {
  const StreamSphereNotificationSettingsScreen({super.key});

  @override
  State<StreamSphereNotificationSettingsScreen> createState() =>
      _StreamSphereNotificationSettingsScreenState();
}

class _StreamSphereNotificationSettingsScreenState
    extends State<StreamSphereNotificationSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notification Settings')),
      body: const Center(
        child: Text('StreamSphere Notification Settings Screen'),
      ),
    );
  }
}
