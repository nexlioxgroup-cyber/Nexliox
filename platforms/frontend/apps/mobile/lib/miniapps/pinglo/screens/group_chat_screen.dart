// Group Chat Screen
// FR-PIN1 - Group Chat Screen
import 'package:flutter/material.dart';

class PingloGroupChatScreen extends StatefulWidget {
  const PingloGroupChatScreen({super.key});

  @override
  State<PingloGroupChatScreen> createState() => _PingloGroupChatScreenState();
}

class _PingloGroupChatScreenState extends State<PingloGroupChatScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Group Chat')),
      body: const Center(child: Text('Pinglo Group Chat Screen')),
    );
  }
}
