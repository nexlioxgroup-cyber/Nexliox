// Seller Central Dashboard Screen
// FR-NEX1 - Seller Central Dashboard Screen
import 'package:flutter/material.dart';

class SellerCentralDashboardScreen extends StatefulWidget {
  const SellerCentralDashboardScreen({super.key});

  @override
  State<SellerCentralDashboardScreen> createState() =>
      _SellerCentralDashboardScreenState();
}

class _SellerCentralDashboardScreenState
    extends State<SellerCentralDashboardScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Seller Central Dashboard')),
      body: const Center(child: Text('Seller Central Dashboard Screen')),
    );
  }
}
