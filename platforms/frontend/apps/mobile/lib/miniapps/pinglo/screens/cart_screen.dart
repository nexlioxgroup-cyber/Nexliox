// Cart Screen
// FR-PIN1.13 - Cart Screen
import 'package:flutter/material.dart';

class PingloCartScreen extends StatefulWidget {
  const PingloCartScreen({super.key});

  @override
  State<PingloCartScreen> createState() => _PingloCartScreenState();
}

class _PingloCartScreenState extends State<PingloCartScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Cart'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Cart Screen'),
      ),
    );
  }
}
