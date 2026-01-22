// More Menu Screen
// FR-PIP1.10 - More Menu Screen
import 'package:flutter/material.dart';

class QuickCastMoreMenuScreen extends StatefulWidget {
  const QuickCastMoreMenuScreen({super.key});

  @override
  State<QuickCastMoreMenuScreen> createState() =>
      _QuickCastMoreMenuScreenState();
}

class _QuickCastMoreMenuScreenState extends State<QuickCastMoreMenuScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('More')),
      body: const Center(child: Text('QuickCast More Menu Screen')),
    );
  }
}
