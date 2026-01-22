// Video Call Screen
// FR-PIN1.4 - Video Call Screen
import 'package:flutter/material.dart';

class PingloVideoCallScreen extends StatefulWidget {
  const PingloVideoCallScreen({super.key});

  @override
  State<PingloVideoCallScreen> createState() => _PingloVideoCallScreenState();
}

class _PingloVideoCallScreenState extends State<PingloVideoCallScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Video Call'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Video Call Screen'),
      ),
    );
  }
}
