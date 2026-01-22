// Group Call Screen
// FR-PIN1.6 - Group Call Screen
import 'package:flutter/material.dart';

class PingloGroupCallScreen extends StatefulWidget {
  const PingloGroupCallScreen({super.key});

  @override
  State<PingloGroupCallScreen> createState() => _PingloGroupCallScreenState();
}

class _PingloGroupCallScreenState extends State<PingloGroupCallScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Group Call'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Group Call Screen'),
      ),
    );
  }
}
