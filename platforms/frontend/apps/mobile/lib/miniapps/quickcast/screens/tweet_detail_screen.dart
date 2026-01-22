// Tweet Detail Page Screen
// FR-PIP1.11 - Tweet Detail Page Screen
import 'package:flutter/material.dart';

class QuickCastTweetDetailScreen extends StatefulWidget {
  const QuickCastTweetDetailScreen({super.key});

  @override
  State<QuickCastTweetDetailScreen> createState() =>
      _QuickCastTweetDetailScreenState();
}

class _QuickCastTweetDetailScreenState
    extends State<QuickCastTweetDetailScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tweet')),
      body: const Center(child: Text('QuickCast Tweet Detail Page Screen')),
    );
  }
}
