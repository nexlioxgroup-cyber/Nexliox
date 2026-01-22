// Questora Search Results Screen
// FR-PX1 - Questora Search Results Screen
import 'package:flutter/material.dart';

class QuestoraSearchResultsScreen extends StatefulWidget {
  const QuestoraSearchResultsScreen({super.key});

  @override
  State<QuestoraSearchResultsScreen> createState() =>
      _QuestoraSearchResultsScreenState();
}

class _QuestoraSearchResultsScreenState
    extends State<QuestoraSearchResultsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search Results')),
      body: const Center(child: Text('Questora Search Results Screen')),
    );
  }
}
