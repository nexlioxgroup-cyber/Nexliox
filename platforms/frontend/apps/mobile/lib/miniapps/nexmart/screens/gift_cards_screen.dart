// Gift Cards Screen
// FR-NEX1 - Gift Cards Screen
import 'package:flutter/material.dart';

class NexMartGiftCardsScreen extends StatefulWidget {
  const NexMartGiftCardsScreen({super.key});

  @override
  State<NexMartGiftCardsScreen> createState() => _NexMartGiftCardsScreenState();
}

class _NexMartGiftCardsScreenState extends State<NexMartGiftCardsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Gift Cards')),
      body: const Center(child: Text('NexMart Gift Cards Screen')),
    );
  }
}
