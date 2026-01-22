// Chat Support Screen
// FR-NEX1 - Chat Support Screen
import 'package:flutter/material.dart';

class NexMartChatSupportScreen extends StatefulWidget {
  const NexMartChatSupportScreen({super.key});

  @override
  State<NexMartChatSupportScreen> createState() =>
      _NexMartChatSupportScreenState();
}

class _NexMartChatSupportScreenState extends State<NexMartChatSupportScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Chat Support')),
      body: const Center(child: Text('NexMart Chat Support Screen')),
    );
  }
}
