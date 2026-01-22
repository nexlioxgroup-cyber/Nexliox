// Search Results Screen
// FR-STR1.20 - Search Results Screen
import 'package:flutter/material.dart';

class StreamSphereSearchResultsScreen extends StatefulWidget {
  const StreamSphereSearchResultsScreen({super.key});

  @override
  State<StreamSphereSearchResultsScreen> createState() =>
      _StreamSphereSearchResultsScreenState();
}

class _StreamSphereSearchResultsScreenState
    extends State<StreamSphereSearchResultsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search')),
      body: const Center(child: Text('StreamSphere Search Results Screen')),
    );
  }
}
