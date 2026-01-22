// Group Chat Screen
// FR-PIX1 - Group Chat Screen
import 'package:flutter/material.dart';

class PixoraGroupChatScreen extends StatefulWidget {
  const PixoraGroupChatScreen({super.key});

  @override
  State<PixoraGroupChatScreen> createState() => _PixoraGroupChatScreenState();
}

class _PixoraGroupChatScreenState extends State<PixoraGroupChatScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Group Chat')),
      body: const Center(child: Text('Pixora Group Chat Screen')),
    );
  }
}
