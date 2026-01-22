// New Chat/Contacts List Screen
// FR-PIN1.8 - New Chat/Contacts List Screen
import 'package:flutter/material.dart';

class PingloNewChatContactsListScreen extends StatefulWidget {
  const PingloNewChatContactsListScreen({super.key});

  @override
  State<PingloNewChatContactsListScreen> createState() =>
      _PingloNewChatContactsListScreenState();
}

class _PingloNewChatContactsListScreenState
    extends State<PingloNewChatContactsListScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('New Chat'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('New Chat/Contacts List Screen'),
      ),
    );
  }
}
