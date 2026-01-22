// Backup & Restore Screen
// FR-PIN1.21 - Backup & Restore Screen
import 'package:flutter/material.dart';

class PingloBackupRestoreScreen extends StatefulWidget {
  const PingloBackupRestoreScreen({super.key});

  @override
  State<PingloBackupRestoreScreen> createState() =>
      _PingloBackupRestoreScreenState();
}

class _PingloBackupRestoreScreenState extends State<PingloBackupRestoreScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Backup & Restore'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Backup & Restore Screen'),
      ),
    );
  }
}
