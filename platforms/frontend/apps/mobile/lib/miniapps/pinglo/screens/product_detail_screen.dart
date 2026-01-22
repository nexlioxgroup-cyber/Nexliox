// Product Detail Screen
// FR-PIN1.12 - Product Detail Screen
import 'package:flutter/material.dart';

class PingloProductDetailScreen extends StatefulWidget {
  const PingloProductDetailScreen({super.key});

  @override
  State<PingloProductDetailScreen> createState() =>
      _PingloProductDetailScreenState();
}

class _PingloProductDetailScreenState extends State<PingloProductDetailScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Product Detail'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Product Detail Screen'),
      ),
    );
  }
}
