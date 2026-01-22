// Communities Screen
// FR-PIP1.7 - Communities Screen
import 'package:flutter/material.dart';

class QuickCastCommunitiesScreen extends StatefulWidget {
  const QuickCastCommunitiesScreen({super.key});

  @override
  State<QuickCastCommunitiesScreen> createState() =>
      _QuickCastCommunitiesScreenState();
}

class _QuickCastCommunitiesScreenState
    extends State<QuickCastCommunitiesScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Communities')),
      body: const Center(child: Text('QuickCast Communities Screen')),
    );
  }
}
