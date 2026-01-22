// Questora Trending Screen
// FR-PX1 - Questora Trending Screen
import 'package:flutter/material.dart';

class QuestoraTrendingScreen extends StatefulWidget {
  const QuestoraTrendingScreen({super.key});

  @override
  State<QuestoraTrendingScreen> createState() => _QuestoraTrendingScreenState();
}

class _QuestoraTrendingScreenState extends State<QuestoraTrendingScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Trending')),
      body: const Center(child: Text('Questora Trending Screen')),
    );
  }
}
