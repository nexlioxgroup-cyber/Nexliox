// Lists Screen
// FR-PIP1.6 - Lists Screen
import 'package:flutter/material.dart';

class QuickCastListsScreen extends StatefulWidget {
  const QuickCastListsScreen({super.key});

  @override
  State<QuickCastListsScreen> createState() => _QuickCastListsScreenState();
}

class _QuickCastListsScreenState extends State<QuickCastListsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Lists')),
      body: const Center(child: Text('QuickCast Lists Screen')),
    );
  }
}
