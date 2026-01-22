// Compose Tweet Screen
// FR-PIP1.13 - Compose Tweet Screen
import 'package:flutter/material.dart';

class QuickCastComposeTweetScreen extends StatefulWidget {
  const QuickCastComposeTweetScreen({super.key});

  @override
  State<QuickCastComposeTweetScreen> createState() =>
      _QuickCastComposeTweetScreenState();
}

class _QuickCastComposeTweetScreenState
    extends State<QuickCastComposeTweetScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Compose Tweet'),
        actions: [
          TextButton(
            onPressed: () {
              // Post the tweet
            },
            child: const Text('Post'),
          ),
        ],
      ),
      body: const Center(child: Text('QuickCast Compose Tweet Screen')),
    );
  }
}
