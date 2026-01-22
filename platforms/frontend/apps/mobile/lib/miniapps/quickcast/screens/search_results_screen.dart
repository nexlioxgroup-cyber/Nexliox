// Search Results Screen
// FR-PIP1.18 - Search Results Screen
import 'package:flutter/material.dart';

class QuickCastSearchResultsScreen extends StatefulWidget {
  const QuickCastSearchResultsScreen({super.key});

  @override
  State<QuickCastSearchResultsScreen> createState() =>
      _QuickCastSearchResultsScreenState();
}

class _QuickCastSearchResultsScreenState
    extends State<QuickCastSearchResultsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search')),
      body: const Center(child: Text('QuickCast Search Results Screen')),
    );
  }
}
