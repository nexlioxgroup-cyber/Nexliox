// Chats List Screen
// FR-PIN1 - Chats List Screen
import 'package:flutter/material.dart';

class PingloChatsListScreen extends StatefulWidget {
  const PingloChatsListScreen({super.key});

  @override
  State<PingloChatsListScreen> createState() => _PingloChatsListScreenState();
}

class _PingloChatsListScreenState extends State<PingloChatsListScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Chats')),
      body: const Center(child: Text('Pinglo Chats List Screen')),
    );
  }
}
