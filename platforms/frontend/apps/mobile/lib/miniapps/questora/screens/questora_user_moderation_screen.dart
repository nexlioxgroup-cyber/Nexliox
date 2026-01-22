// Questora User Moderation Screen
// FR-PX1 - Questora User Moderation Screen
import 'package:flutter/material.dart';

class QuestoraUserModerationScreen extends StatefulWidget {
  const QuestoraUserModerationScreen({super.key});

  @override
  State<QuestoraUserModerationScreen> createState() =>
      _QuestoraUserModerationScreenState();
}

class _QuestoraUserModerationScreenState
    extends State<QuestoraUserModerationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('User Moderation')),
      body: const Center(child: Text('Questora User Moderation Screen')),
    );
  }
}
