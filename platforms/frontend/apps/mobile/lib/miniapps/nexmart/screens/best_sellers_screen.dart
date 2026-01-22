// Best Sellers Screen
// FR-NEX1 - Best Sellers Screen
import 'package:flutter/material.dart';

class NexMartBestSellersScreen extends StatefulWidget {
  const NexMartBestSellersScreen({super.key});

  @override
  State<NexMartBestSellersScreen> createState() =>
      _NexMartBestSellersScreenState();
}

class _NexMartBestSellersScreenState extends State<NexMartBestSellersScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Best Sellers')),
      body: const Center(child: Text('NexMart Best Sellers Screen')),
    );
  }
}
