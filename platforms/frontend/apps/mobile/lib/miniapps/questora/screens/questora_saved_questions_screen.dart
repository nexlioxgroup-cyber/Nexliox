// Questora Saved Questions Screen
// FR-PX1 - Questora Saved Questions Screen
import 'package:flutter/material.dart';

class QuestoraSavedQuestionsScreen extends StatefulWidget {
  const QuestoraSavedQuestionsScreen({super.key});

  @override
  State<QuestoraSavedQuestionsScreen> createState() =>
      _QuestoraSavedQuestionsScreenState();
}

class _QuestoraSavedQuestionsScreenState
    extends State<QuestoraSavedQuestionsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Saved Questions')),
      body: const Center(child: Text('Questora Saved Questions Screen')),
    );
  }
}
