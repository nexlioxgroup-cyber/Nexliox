// Search Results Screen
// FR-PRO1.19 - Search Results Screen
import 'package:flutter/material.dart';

class ProLinkSearchResultsScreen extends StatefulWidget {
  const ProLinkSearchResultsScreen({super.key});

  @override
  State<ProLinkSearchResultsScreen> createState() =>
      _ProLinkSearchResultsScreenState();
}

class _ProLinkSearchResultsScreenState
    extends State<ProLinkSearchResultsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search')),
      body: const Center(child: Text('ProLink Search Results Screen')),
    );
  }
}
