// Search Filters Screen
// FR-NEX1 - Search Filters Screen
import 'package:flutter/material.dart';

class NexMartSearchFiltersScreen extends StatefulWidget {
  const NexMartSearchFiltersScreen({super.key});

  @override
  State<NexMartSearchFiltersScreen> createState() =>
      _NexMartSearchFiltersScreenState();
}

class _NexMartSearchFiltersScreenState
    extends State<NexMartSearchFiltersScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search Filters')),
      body: const Center(child: Text('NexMart Search Filters Screen')),
    );
  }
}
