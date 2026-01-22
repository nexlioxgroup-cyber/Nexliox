// Buy Now Screen
// FR-NEX1 - Buy Now Screen
import 'package:flutter/material.dart';

class NexMartBuyNowScreen extends StatefulWidget {
  const NexMartBuyNowScreen({super.key});

  @override
  State<NexMartBuyNowScreen> createState() => _NexMartBuyNowScreenState();
}

class _NexMartBuyNowScreenState extends State<NexMartBuyNowScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Buy Now')),
      body: const Center(child: Text('NexMart Buy Now Screen')),
    );
  }
}
