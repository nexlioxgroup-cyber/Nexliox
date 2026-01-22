// Message Requests Screen
// FR-PIX1 - Message Requests Screen
import 'package:flutter/material.dart';

class PixoraMessageRequestsScreen extends StatefulWidget {
  const PixoraMessageRequestsScreen({super.key});

  @override
  State<PixoraMessageRequestsScreen> createState() =>
      _PixoraMessageRequestsScreenState();
}

class _PixoraMessageRequestsScreenState
    extends State<PixoraMessageRequestsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Message Requests')),
      body: const Center(child: Text('Pixora Message Requests Screen')),
    );
  }
}
