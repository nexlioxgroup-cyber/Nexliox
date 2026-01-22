// Notifications Inbox Screen
// FR-STR1.46 - Notifications Inbox Screen
import 'package:flutter/material.dart';

class StreamSphereNotificationsInboxScreen extends StatefulWidget {
  const StreamSphereNotificationsInboxScreen({super.key});

  @override
  State<StreamSphereNotificationsInboxScreen> createState() =>
      _StreamSphereNotificationsInboxScreenState();
}

class _StreamSphereNotificationsInboxScreenState
    extends State<StreamSphereNotificationsInboxScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notifications')),
      body: const Center(
        child: Text('StreamSphere Notifications Inbox Screen'),
      ),
    );
  }
}
