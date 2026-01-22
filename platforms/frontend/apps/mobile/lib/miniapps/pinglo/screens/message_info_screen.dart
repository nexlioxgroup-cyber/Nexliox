// Message Info Screen
// FR-PIN1 - Message Info Screen
import 'package:flutter/material.dart';

class PingloMessageInfoScreen extends StatefulWidget {
  const PingloMessageInfoScreen({super.key});

  @override
  State<PingloMessageInfoScreen> createState() =>
      _PingloMessageInfoScreenState();
}

class _PingloMessageInfoScreenState extends State<PingloMessageInfoScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Message Info')),
      body: const Center(child: Text('Pinglo Message Info Screen')),
    );
  }
}
