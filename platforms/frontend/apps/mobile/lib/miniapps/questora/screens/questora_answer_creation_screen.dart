// Questora Answer Creation Screen
// FR-PX1 - Questora Answer Creation Screen
import 'package:flutter/material.dart';

class QuestoraAnswerCreationScreen extends StatefulWidget {
  const QuestoraAnswerCreationScreen({super.key});

  @override
  State<QuestoraAnswerCreationScreen> createState() =>
      _QuestoraAnswerCreationScreenState();
}

class _QuestoraAnswerCreationScreenState
    extends State<QuestoraAnswerCreationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Write Answer')),
      body: const Center(child: Text('Questora Answer Creation Screen')),
    );
  }
}
