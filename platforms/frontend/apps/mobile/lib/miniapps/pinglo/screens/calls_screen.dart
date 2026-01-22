// Calls Screen
// FR-PIN1 - Calls Screen
import 'package:flutter/material.dart';

class PingloCallsScreen extends StatefulWidget {
  const PingloCallsScreen({super.key});

  @override
  State<PingloCallsScreen> createState() => _PingloCallsScreenState();
}

class _PingloCallsScreenState extends State<PingloCallsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Calls')),
      body: const Center(child: Text('Pinglo Calls Screen')),
    );
  }
}
