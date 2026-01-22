// Privacy & Safety Screen
// FR-PIP1.23 - Privacy & Safety Screen
import 'package:flutter/material.dart';

class QuickCastPrivacySafetyScreen extends StatefulWidget {
  const QuickCastPrivacySafetyScreen({super.key});

  @override
  State<QuickCastPrivacySafetyScreen> createState() =>
      _QuickCastPrivacySafetyScreenState();
}

class _QuickCastPrivacySafetyScreenState
    extends State<QuickCastPrivacySafetyScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Privacy & Safety')),
      body: const Center(child: Text('QuickCast Privacy & Safety Screen')),
    );
  }
}
