// Call History Screen
// FR-PIN1.5 - Call History Screen
import 'package:flutter/material.dart';

class PingloCallHistoryScreen extends StatefulWidget {
  const PingloCallHistoryScreen({super.key});

  @override
  State<PingloCallHistoryScreen> createState() =>
      _PingloCallHistoryScreenState();
}

class _PingloCallHistoryScreenState extends State<PingloCallHistoryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Call History'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Call History Screen'),
      ),
    );
  }
}
