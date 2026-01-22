// Thread View Screen
// FR-PIP1.12 - Thread View Screen
import 'package:flutter/material.dart';

class QuickCastThreadViewScreen extends StatefulWidget {
  const QuickCastThreadViewScreen({super.key});

  @override
  State<QuickCastThreadViewScreen> createState() =>
      _QuickCastThreadViewScreenState();
}

class _QuickCastThreadViewScreenState extends State<QuickCastThreadViewScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Thread')),
      body: const Center(child: Text('QuickCast Thread View Screen')),
    );
  }
}
