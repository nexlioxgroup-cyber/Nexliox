// Category Navigation (All Departments) Screen
// FR-NEX1 - Category Navigation (All Departments) Screen
import 'package:flutter/material.dart';

class NexMartCategoryNavigationScreen extends StatefulWidget {
  const NexMartCategoryNavigationScreen({super.key});

  @override
  State<NexMartCategoryNavigationScreen> createState() =>
      _NexMartCategoryNavigationScreenState();
}

class _NexMartCategoryNavigationScreenState
    extends State<NexMartCategoryNavigationScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('All Departments')),
      body: const Center(
        child: Text('NexMart Category Navigation (All Departments) Screen'),
      ),
    );
  }
}
