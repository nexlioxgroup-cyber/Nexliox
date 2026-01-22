// One-to-One Chat Screen
// FR-PIN1 - One-to-One Chat Screen
import 'package:flutter/material.dart';

class PingloOneToOneChatScreen extends StatefulWidget {
  const PingloOneToOneChatScreen({super.key});

  @override
  State<PingloOneToOneChatScreen> createState() =>
      _PingloOneToOneChatScreenState();
}

class _PingloOneToOneChatScreenState extends State<PingloOneToOneChatScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Chat')),
      body: const Center(child: Text('Pinglo One-to-One Chat Screen')),
    );
  }
}
