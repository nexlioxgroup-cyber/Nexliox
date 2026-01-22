// Search Filters Screen
// FR-PIX1 - Search Filters Screen
import 'package:flutter/material.dart';

class PixoraSearchFiltersScreen extends StatefulWidget {
  const PixoraSearchFiltersScreen({super.key});

  @override
  State<PixoraSearchFiltersScreen> createState() =>
      _PixoraSearchFiltersScreenState();
}

class _PixoraSearchFiltersScreenState extends State<PixoraSearchFiltersScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Search Filters')),
      body: const Center(child: Text('Pixora Search Filters Screen')),
    );
  }
}
