// Updates / Status Screen
// FR-PIN1 - Updates / Status Screen
import 'package:flutter/material.dart';

class PingloUpdatesStatusScreen extends StatefulWidget {
  const PingloUpdatesStatusScreen({super.key});

  @override
  State<PingloUpdatesStatusScreen> createState() =>
      _PingloUpdatesStatusScreenState();
}

class _PingloUpdatesStatusScreenState extends State<PingloUpdatesStatusScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Updates')),
      body: const Center(child: Text('Pinglo Updates / Status Screen')),
    );
  }
}
