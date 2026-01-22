// Business Profile Screen
// FR-PIN1.10 - Business Profile Screen
import 'package:flutter/material.dart';

class PingloBusinessProfileScreen extends StatefulWidget {
  const PingloBusinessProfileScreen({super.key});

  @override
  State<PingloBusinessProfileScreen> createState() =>
      _PingloBusinessProfileScreenState();
}

class _PingloBusinessProfileScreenState
    extends State<PingloBusinessProfileScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Business Profile'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Business Profile Screen'),
      ),
    );
  }
}
