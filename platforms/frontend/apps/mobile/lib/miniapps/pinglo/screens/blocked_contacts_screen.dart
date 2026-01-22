// Blocked Contacts Screen
// FR-PIN1.9 - Blocked Contacts Screen
import 'package:flutter/material.dart';

class PingloBlockedContactsScreen extends StatefulWidget {
  const PingloBlockedContactsScreen({super.key});

  @override
  State<PingloBlockedContactsScreen> createState() =>
      _PingloBlockedContactsScreenState();
}

class _PingloBlockedContactsScreenState
    extends State<PingloBlockedContactsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Blocked Contacts'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Blocked Contacts Screen'),
      ),
    );
  }
}
