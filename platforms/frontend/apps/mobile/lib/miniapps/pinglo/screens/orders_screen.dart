// Orders Screen
// FR-PIN1.14 - Orders Screen
import 'package:flutter/material.dart';

class PingloOrdersScreen extends StatefulWidget {
  const PingloOrdersScreen({super.key});

  @override
  State<PingloOrdersScreen> createState() => _PingloOrdersScreenState();
}

class _PingloOrdersScreenState extends State<PingloOrdersScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Orders'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Orders Screen'),
      ),
    );
  }
}
