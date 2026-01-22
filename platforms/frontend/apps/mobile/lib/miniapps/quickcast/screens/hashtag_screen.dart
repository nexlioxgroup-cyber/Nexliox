// Hashtag Page Screen
// FR-PIP1.20 - Hashtag Page Screen
import 'package:flutter/material.dart';

class QuickCastHashtagScreen extends StatefulWidget {
  const QuickCastHashtagScreen({super.key});

  @override
  State<QuickCastHashtagScreen> createState() => _QuickCastHashtagScreenState();
}

class _QuickCastHashtagScreenState extends State<QuickCastHashtagScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('#Hashtag')),
      body: const Center(child: Text('QuickCast Hashtag Page Screen')),
    );
  }
}
