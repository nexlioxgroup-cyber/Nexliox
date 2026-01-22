// Questora Topic Screen
// FR-PX1 - Questora Topic Screen
import 'package:flutter/material.dart';

class QuestoraTopicScreen extends StatefulWidget {
  const QuestoraTopicScreen({super.key});

  @override
  State<QuestoraTopicScreen> createState() => _QuestoraTopicScreenState();
}

class _QuestoraTopicScreenState extends State<QuestoraTopicScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Topic')),
      body: const Center(child: Text('Questora Topic Screen')),
    );
  }
}
