// Notifications Inbox Screen
// FR-VIS1.25 - Notifications Inbox Screen
import 'package:flutter/material.dart';

class VisionDeskNotificationsInboxScreen extends StatefulWidget {
  const VisionDeskNotificationsInboxScreen({super.key});

  @override
  State<VisionDeskNotificationsInboxScreen> createState() =>
      _VisionDeskNotificationsInboxScreenState();
}

class _VisionDeskNotificationsInboxScreenState
    extends State<VisionDeskNotificationsInboxScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications Inbox'),
        backgroundColor: Colors.black,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Notifications Inbox Screen'),
      ),
    );
  }
}
