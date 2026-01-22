// Questora People Screen
// FR-PX1 - Questora People Screen
import 'package:flutter/material.dart';

class QuestoraPeopleScreen extends StatefulWidget {
  const QuestoraPeopleScreen({super.key});

  @override
  State<QuestoraPeopleScreen> createState() => _QuestoraPeopleScreenState();
}

class _QuestoraPeopleScreenState extends State<QuestoraPeopleScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('People')),
      body: const Center(child: Text('Questora People Screen')),
    );
  }
}
