// Security Screen
// FR-PIN1.18 - Security Screen
import 'package:flutter/material.dart';

class PingloSecurityScreen extends StatefulWidget {
  const PingloSecurityScreen({super.key});

  @override
  State<PingloSecurityScreen> createState() => _PingloSecurityScreenState();
}

class _PingloSecurityScreenState extends State<PingloSecurityScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Security'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Security Screen'),
      ),
    );
  }
}
