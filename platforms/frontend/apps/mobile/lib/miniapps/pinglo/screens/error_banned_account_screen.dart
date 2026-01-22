// Error/Banned Account Page Screen
// FR-PIN1.29 - Error/Banned Account Page Screen
import 'package:flutter/material.dart';

class PingloErrorBannedAccountScreen extends StatefulWidget {
  const PingloErrorBannedAccountScreen({super.key});

  @override
  State<PingloErrorBannedAccountScreen> createState() =>
      _PingloErrorBannedAccountScreenState();
}

class _PingloErrorBannedAccountScreenState
    extends State<PingloErrorBannedAccountScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Account Error'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Error/Banned Account Page Screen'),
      ),
    );
  }
}
