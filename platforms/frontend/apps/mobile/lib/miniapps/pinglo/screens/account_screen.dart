// Account Screen
// FR-PIN1.16 - Account Screen
import 'package:flutter/material.dart';

class PingloAccountScreen extends StatefulWidget {
  const PingloAccountScreen({super.key});

  @override
  State<PingloAccountScreen> createState() => _PingloAccountScreenState();
}

class _PingloAccountScreenState extends State<PingloAccountScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Account'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Account Screen'),
      ),
    );
  }
}
