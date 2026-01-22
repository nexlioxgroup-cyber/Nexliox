// Category Listing Page Screen
// FR-NEX1 - Category Listing Page Screen
import 'package:flutter/material.dart';

class NexMartCategoryListingScreen extends StatefulWidget {
  const NexMartCategoryListingScreen({super.key});

  @override
  State<NexMartCategoryListingScreen> createState() =>
      _NexMartCategoryListingScreenState();
}

class _NexMartCategoryListingScreenState
    extends State<NexMartCategoryListingScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Category Listing')),
      body: const Center(child: Text('NexMart Category Listing Page Screen')),
    );
  }
}
