// Your Recommendations Screen
// FR-NEX1 - Your Recommendations Screen
import 'package:flutter/material.dart';

class NexMartYourRecommendationsScreen extends StatefulWidget {
  const NexMartYourRecommendationsScreen({super.key});

  @override
  State<NexMartYourRecommendationsScreen> createState() =>
      _NexMartYourRecommendationsScreenState();
}

class _NexMartYourRecommendationsScreenState
    extends State<NexMartYourRecommendationsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Your Recommendations')),
      body: const Center(child: Text('NexMart Your Recommendations Screen')),
    );
  }
}
