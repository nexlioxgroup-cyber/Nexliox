// Chats Settings Screen
// FR-PIN1.19 - Chats Settings Screen
import 'package:flutter/material.dart';

class PingloChatsSettingsScreen extends StatefulWidget {
  const PingloChatsSettingsScreen({super.key});

  @override
  State<PingloChatsSettingsScreen> createState() =>
      _PingloChatsSettingsScreenState();
}

class _PingloChatsSettingsScreenState extends State<PingloChatsSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Chats Settings'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Chats Settings Screen'),
      ),
    );
  }
}
