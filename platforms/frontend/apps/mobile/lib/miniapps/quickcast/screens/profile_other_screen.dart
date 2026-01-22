// Profile (other user) Screen
// FR-PIP1.9 - Profile (other user) Screen
import 'package:flutter/material.dart';

class QuickCastProfileOtherScreen extends StatefulWidget {
  const QuickCastProfileOtherScreen({super.key});

  @override
  State<QuickCastProfileOtherScreen> createState() =>
      _QuickCastProfileOtherScreenState();
}

class _QuickCastProfileOtherScreenState
    extends State<QuickCastProfileOtherScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('User Profile'),
        actions: [
          IconButton(
            icon: const Icon(Icons.more_vert),
            onPressed: () {
              // Show profile options
            },
          ),
        ],
      ),
      body: const Center(child: Text('QuickCast Profile (other user) Screen')),
    );
  }
}
