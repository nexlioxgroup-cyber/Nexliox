// Seller Analytics Screen
// FR-NEX1 - Seller Analytics Screen
import 'package:flutter/material.dart';

class SellerAnalyticsScreen extends StatefulWidget {
  const SellerAnalyticsScreen({super.key});

  @override
  State<SellerAnalyticsScreen> createState() => _SellerAnalyticsScreenState();
}

class _SellerAnalyticsScreenState extends State<SellerAnalyticsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Seller Analytics')),
      body: const Center(child: Text('Seller Analytics Screen')),
    );
  }
}
