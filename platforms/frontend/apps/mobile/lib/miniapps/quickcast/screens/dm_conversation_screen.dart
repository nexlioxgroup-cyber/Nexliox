// DM Conversation Screen
// FR-PIP1.29 - DM Conversation Screen
import 'package:flutter/material.dart';

class QuickCastDMConversationScreen extends StatefulWidget {
  const QuickCastDMConversationScreen({super.key});

  @override
  State<QuickCastDMConversationScreen> createState() =>
      _QuickCastDMConversationScreenState();
}

class _QuickCastDMConversationScreenState
    extends State<QuickCastDMConversationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Conversation')),
      body: const Center(child: Text('QuickCast DM Conversation Screen')),
    );
  }
}
