// Recommendations Page Screen
// FR-NEX1 - Recommendations Page Screen
import 'package:flutter/material.dart';

class NexMartRecommendationsScreen extends StatefulWidget {
  const NexMartRecommendationsScreen({super.key});

  @override
  State<NexMartRecommendationsScreen> createState() =>
      _NexMartRecommendationsScreenState();
}

class _NexMartRecommendationsScreenState
    extends State<NexMartRecommendationsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Recommendations')),
      body: const Center(child: Text('NexMart Recommendations Page Screen')),
    );
  }
}
