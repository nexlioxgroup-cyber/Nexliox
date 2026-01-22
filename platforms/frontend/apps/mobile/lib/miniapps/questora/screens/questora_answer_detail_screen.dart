// Questora Answer Detail Screen
// FR-PX1 - Questora Answer Detail Screen
import 'package:flutter/material.dart';

class QuestoraAnswerDetailScreen extends StatefulWidget {
  const QuestoraAnswerDetailScreen({super.key});

  @override
  State<QuestoraAnswerDetailScreen> createState() =>
      _QuestoraAnswerDetailScreenState();
}

class _QuestoraAnswerDetailScreenState
    extends State<QuestoraAnswerDetailScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Answer')),
      body: const Center(child: Text('Questora Answer Detail Screen')),
    );
  }
}
