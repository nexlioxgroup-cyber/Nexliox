// Chat Conversation Screen
// FR-PRO1.34 - Chat Conversation Screen
import 'package:flutter/material.dart';

class ProLinkChatConversationScreen extends StatefulWidget {
  const ProLinkChatConversationScreen({super.key});

  @override
  State<ProLinkChatConversationScreen> createState() =>
      _ProLinkChatConversationScreenState();
}

class _ProLinkChatConversationScreenState
    extends State<ProLinkChatConversationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Chat')),
      body: const Center(child: Text('ProLink Chat Conversation Screen')),
    );
  }
}
