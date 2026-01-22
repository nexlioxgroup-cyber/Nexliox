// Profile Setup Screen
// FR-PIN1.27 - Profile Setup Screen
import 'package:flutter/material.dart';

class PingloProfileSetupScreen extends StatefulWidget {
  const PingloProfileSetupScreen({super.key});

  @override
  State<PingloProfileSetupScreen> createState() =>
      _PingloProfileSetupScreenState();
}

class _PingloProfileSetupScreenState extends State<PingloProfileSetupScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile Setup'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Profile Setup Screen'),
      ),
    );
  }
}
