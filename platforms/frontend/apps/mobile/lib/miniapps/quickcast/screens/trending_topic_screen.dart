// Trending Topic Page Screen
// FR-PIP1.19 - Trending Topic Page Screen
import 'package:flutter/material.dart';

class QuickCastTrendingTopicScreen extends StatefulWidget {
  const QuickCastTrendingTopicScreen({super.key});

  @override
  State<QuickCastTrendingTopicScreen> createState() =>
      _QuickCastTrendingTopicScreenState();
}

class _QuickCastTrendingTopicScreenState
    extends State<QuickCastTrendingTopicScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Trending')),
      body: const Center(child: Text('QuickCast Trending Topic Page Screen')),
    );
  }
}
