// Questions & Answers Screen
// FR-NEX1 - Questions & Answers Screen
import 'package:flutter/material.dart';

class NexMartQuestionsAnswersScreen extends StatefulWidget {
  const NexMartQuestionsAnswersScreen({super.key});

  @override
  State<NexMartQuestionsAnswersScreen> createState() =>
      _NexMartQuestionsAnswersScreenState();
}

class _NexMartQuestionsAnswersScreenState
    extends State<NexMartQuestionsAnswersScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Questions & Answers')),
      body: const Center(child: Text('NexMart Questions & Answers Screen')),
    );
  }
}
