// Backup Progress Screen
// FR-PIN1.24 - Backup Progress Screen
import 'package:flutter/material.dart';

class PingloBackupProgressScreen extends StatefulWidget {
  const PingloBackupProgressScreen({super.key});

  @override
  State<PingloBackupProgressScreen> createState() =>
      _PingloBackupProgressScreenState();
}

class _PingloBackupProgressScreenState
    extends State<PingloBackupProgressScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Backup Progress'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Backup Progress Screen'),
      ),
    );
  }
}
