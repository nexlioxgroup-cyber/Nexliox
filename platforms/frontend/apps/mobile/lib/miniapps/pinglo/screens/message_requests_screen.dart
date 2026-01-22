// Message Requests Screen
// FR-PIN1.22 - Message Requests Screen
import 'package:flutter/material.dart';

class PingloMessageRequestsScreen extends StatefulWidget {
  const PingloMessageRequestsScreen({super.key});

  @override
  State<PingloMessageRequestsScreen> createState() =>
      _PingloMessageRequestsScreenState();
}

class _PingloMessageRequestsScreenState
    extends State<PingloMessageRequestsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Message Requests'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Message Requests Screen'),
      ),
    );
  }
}
