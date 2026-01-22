// Questora Blogs Screen
// FR-PX1 - Questora Blogs Screen
import 'package:flutter/material.dart';

class QuestoraBlogsScreen extends StatefulWidget {
  const QuestoraBlogsScreen({super.key});

  @override
  State<QuestoraBlogsScreen> createState() => _QuestoraBlogsScreenState();
}

class _QuestoraBlogsScreenState extends State<QuestoraBlogsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Blogs')),
      body: const Center(child: Text('Questora Blogs Screen')),
    );
  }
}
