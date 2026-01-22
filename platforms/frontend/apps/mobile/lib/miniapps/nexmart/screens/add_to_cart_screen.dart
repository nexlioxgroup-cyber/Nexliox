// Add to Cart Screen
// FR-NEX1 - Add to Cart Screen
import 'package:flutter/material.dart';

class NexMartAddToCartScreen extends StatefulWidget {
  const NexMartAddToCartScreen({super.key});

  @override
  State<NexMartAddToCartScreen> createState() => _NexMartAddToCartScreenState();
}

class _NexMartAddToCartScreenState extends State<NexMartAddToCartScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Add to Cart')),
      body: const Center(child: Text('NexMart Add to Cart Screen')),
    );
  }
}
