// Quick Replies Screen
// FR-PIN1.15 - Quick Replies Screen
import 'package:flutter/material.dart';

class PingloQuickRepliesScreen extends StatefulWidget {
  const PingloQuickRepliesScreen({super.key});

  @override
  State<PingloQuickRepliesScreen> createState() =>
      _PingloQuickRepliesScreenState();
}

class _PingloQuickRepliesScreenState extends State<PingloQuickRepliesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Quick Replies'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Quick Replies Screen'),
      ),
    );
  }
}
