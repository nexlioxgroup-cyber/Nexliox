// Poll View Screen
// FR-PIP1.15 - Poll View Screen
import 'package:flutter/material.dart';

class QuickCastPollViewScreen extends StatefulWidget {
  const QuickCastPollViewScreen({super.key});

  @override
  State<QuickCastPollViewScreen> createState() =>
      _QuickCastPollViewScreenState();
}

class _QuickCastPollViewScreenState extends State<QuickCastPollViewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Poll')),
      body: const Center(child: Text('QuickCast Poll View Screen')),
    );
  }
}
