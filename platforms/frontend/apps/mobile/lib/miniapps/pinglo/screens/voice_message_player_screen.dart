// Voice Message Player Screen
// FR-PIN1.1 - Voice Message Player Screen
import 'package:flutter/material.dart';

class PingloVoiceMessagePlayerScreen extends StatefulWidget {
  const PingloVoiceMessagePlayerScreen({super.key});

  @override
  State<PingloVoiceMessagePlayerScreen> createState() =>
      _PingloVoiceMessagePlayerScreenState();
}

class _PingloVoiceMessagePlayerScreenState
    extends State<PingloVoiceMessagePlayerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Voice Message'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Voice Message Player Screen'),
      ),
    );
  }
}
