// Archived Chats Screen
// FR-PIN1 - Archived Chats Screen
import 'package:flutter/material.dart';

class PingloArchivedChatsScreen extends StatefulWidget {
  const PingloArchivedChatsScreen({super.key});

  @override
  State<PingloArchivedChatsScreen> createState() =>
      _PingloArchivedChatsScreenState();
}

class _PingloArchivedChatsScreenState extends State<PingloArchivedChatsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Archived Chats')),
      body: const Center(child: Text('Pinglo Archived Chats Screen')),
    );
  }
}
