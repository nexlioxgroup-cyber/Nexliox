// Questora Moderation Screen
// FR-PX1 - Questora Moderation Screen
import 'package:flutter/material.dart';

class QuestoraModerationScreen extends StatefulWidget {
  const QuestoraModerationScreen({super.key});

  @override
  State<QuestoraModerationScreen> createState() =>
      _QuestoraModerationScreenState();
}

class _QuestoraModerationScreenState extends State<QuestoraModerationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Moderation')),
      body: const Center(child: Text('Questora Moderation Screen')),
    );
  }
}
