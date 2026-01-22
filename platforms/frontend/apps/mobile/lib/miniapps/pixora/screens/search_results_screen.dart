// Search Results Screen
// FR-PIX1 - Search Results Screen
import 'package:flutter/material.dart';

class PixoraSearchResultsScreen extends StatefulWidget {
  const PixoraSearchResultsScreen({super.key});

  @override
  State<PixoraSearchResultsScreen> createState() =>
      _PixoraSearchResultsScreenState();
}

class _PixoraSearchResultsScreenState extends State<PixoraSearchResultsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search Results')),
      body: const Center(child: Text('Pixora Search Results Screen')),
    );
  }
}
