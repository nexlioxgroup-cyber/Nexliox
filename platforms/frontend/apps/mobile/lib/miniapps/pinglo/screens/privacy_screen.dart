// Privacy Screen
// FR-PIN1.17 - Privacy Screen
import 'package:flutter/material.dart';

class PingloPrivacyScreen extends StatefulWidget {
  const PingloPrivacyScreen({super.key});

  @override
  State<PingloPrivacyScreen> createState() => _PingloPrivacyScreenState();
}

class _PingloPrivacyScreenState extends State<PingloPrivacyScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Privacy'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Privacy Screen'),
      ),
    );
  }
}
