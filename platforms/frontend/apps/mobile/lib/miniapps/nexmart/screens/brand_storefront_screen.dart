// Brand Storefront Screen
// FR-NEX1 - Brand Storefront Screen
import 'package:flutter/material.dart';

class NexMartBrandStorefrontScreen extends StatefulWidget {
  const NexMartBrandStorefrontScreen({super.key});

  @override
  State<NexMartBrandStorefrontScreen> createState() =>
      _NexMartBrandStorefrontScreenState();
}

class _NexMartBrandStorefrontScreenState
    extends State<NexMartBrandStorefrontScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Brand Storefront')),
      body: const Center(child: Text('NexMart Brand Storefront Screen')),
    );
  }
}
