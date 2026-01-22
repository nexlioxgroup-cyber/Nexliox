// Search Filters Screen
// FR-PRO1.20 - Search Filters Screen
import 'package:flutter/material.dart';

class ProLinkSearchFiltersScreen extends StatefulWidget {
  const ProLinkSearchFiltersScreen({super.key});

  @override
  State<ProLinkSearchFiltersScreen> createState() =>
      _ProLinkSearchFiltersScreenState();
}

class _ProLinkSearchFiltersScreenState
    extends State<ProLinkSearchFiltersScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search Filters')),
      body: const Center(child: Text('ProLink Search Filters Screen')),
    );
  }
}
