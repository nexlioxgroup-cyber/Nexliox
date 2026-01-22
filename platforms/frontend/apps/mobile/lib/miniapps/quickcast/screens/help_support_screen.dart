// Help & Support Screen
// FR-PIP1.36 - Help & Support Screen
import 'package:flutter/material.dart';

class QuickCastHelpSupportScreen extends StatefulWidget {
  const QuickCastHelpSupportScreen({super.key});

  @override
  State<QuickCastHelpSupportScreen> createState() =>
      _QuickCastHelpSupportScreenState();
}

class _QuickCastHelpSupportScreenState
    extends State<QuickCastHelpSupportScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Help & Support')),
      body: const Center(child: Text('QuickCast Help & Support Screen')),
    );
  }
}
