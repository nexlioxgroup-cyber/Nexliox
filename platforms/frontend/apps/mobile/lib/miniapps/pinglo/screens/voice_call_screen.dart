// Voice Call Screen
// FR-PIN1.3 - Voice Call Screen
import 'package:flutter/material.dart';

class PingloVoiceCallScreen extends StatefulWidget {
  const PingloVoiceCallScreen({super.key});

  @override
  State<PingloVoiceCallScreen> createState() => _PingloVoiceCallScreenState();
}

class _PingloVoiceCallScreenState extends State<PingloVoiceCallScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Voice Call'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Voice Call Screen'),
      ),
    );
  }
}
