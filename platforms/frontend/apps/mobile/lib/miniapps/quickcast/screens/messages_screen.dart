// Messages (DM Inbox) Screen
// FR-PIP1.4 - Messages Screen
import 'package:flutter/material.dart';

class QuickCastMessagesScreen extends StatefulWidget {
  const QuickCastMessagesScreen({super.key});

  @override
  State<QuickCastMessagesScreen> createState() =>
      _QuickCastMessagesScreenState();
}

class _QuickCastMessagesScreenState extends State<QuickCastMessagesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Messages')),
      body: const Center(child: Text('QuickCast Messages (DM Inbox) Screen')),
    );
  }
}
