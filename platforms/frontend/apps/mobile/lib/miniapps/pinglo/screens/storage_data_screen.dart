// Storage & Data Screen
// FR-PIN1.20 - Storage & Data Screen
import 'package:flutter/material.dart';

class PingloStorageDataScreen extends StatefulWidget {
  const PingloStorageDataScreen({super.key});

  @override
  State<PingloStorageDataScreen> createState() =>
      _PingloStorageDataScreenState();
}

class _PingloStorageDataScreenState extends State<PingloStorageDataScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Storage & Data'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Storage & Data Screen'),
      ),
    );
  }
}
