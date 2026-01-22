// Chat Conversation Screen
// FR-PIX1 - Chat Conversation Screen
import 'package:flutter/material.dart';

class PixoraChatConversationScreen extends StatefulWidget {
  const PixoraChatConversationScreen({super.key});

  @override
  State<PixoraChatConversationScreen> createState() =>
      _PixoraChatConversationScreenState();
}

class _PixoraChatConversationScreenState
    extends State<PixoraChatConversationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Chat')),
      body: const Center(child: Text('Pixora Chat Conversation Screen')),
    );
  }
}
