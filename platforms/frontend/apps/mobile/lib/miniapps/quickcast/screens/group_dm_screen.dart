// Group DM Screen
// FR-PIP1.30 - Group DM Screen
import 'package:flutter/material.dart';

class QuickCastGroupDMScreen extends StatefulWidget {
  const QuickCastGroupDMScreen({super.key});

  @override
  State<QuickCastGroupDMScreen> createState() => _QuickCastGroupDMScreenState();
}

class _QuickCastGroupDMScreenState extends State<QuickCastGroupDMScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Group Chat')),
      body: const Center(child: Text('QuickCast Group DM Screen')),
    );
  }
}
