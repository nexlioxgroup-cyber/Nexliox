// Error / Suspended Account Page Screen
// FR-PIP1.35 - Error / Suspended Account Page Screen
import 'package:flutter/material.dart';

class QuickCastErrorSuspendedScreen extends StatefulWidget {
  const QuickCastErrorSuspendedScreen({super.key});

  @override
  State<QuickCastErrorSuspendedScreen> createState() =>
      _QuickCastErrorSuspendedScreenState();
}

class _QuickCastErrorSuspendedScreenState
    extends State<QuickCastErrorSuspendedScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Account')),
      body: const Center(
        child: Text('QuickCast Error / Suspended Account Page Screen'),
      ),
    );
  }
}
