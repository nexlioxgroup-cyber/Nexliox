// Orders (Seller) Screen
// FR-NEX1 - Orders (Seller) Screen
import 'package:flutter/material.dart';

class OrdersSellerScreen extends StatefulWidget {
  const OrdersSellerScreen({super.key});

  @override
  State<OrdersSellerScreen> createState() => _OrdersSellerScreenState();
}

class _OrdersSellerScreenState extends State<OrdersSellerScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Orders (Seller)')),
      body: const Center(child: Text('Orders (Seller) Screen')),
    );
  }
}
