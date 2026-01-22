// Topic Page Screen
// FR-PIP1.21 - Topic Page Screen
import 'package:flutter/material.dart';

class QuickCastTopicScreen extends StatefulWidget {
  const QuickCastTopicScreen({super.key});

  @override
  State<QuickCastTopicScreen> createState() => _QuickCastTopicScreenState();
}

class _QuickCastTopicScreenState extends State<QuickCastTopicScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Topic')),
      body: const Center(child: Text('QuickCast Topic Page Screen')),
    );
  }
}
