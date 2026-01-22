// Catalog Screen
// FR-PIN1.11 - Catalog Screen
import 'package:flutter/material.dart';

class PingloCatalogScreen extends StatefulWidget {
  const PingloCatalogScreen({super.key});

  @override
  State<PingloCatalogScreen> createState() => _PingloCatalogScreenState();
}

class _PingloCatalogScreenState extends State<PingloCatalogScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Catalog'),
        backgroundColor: Colors.green,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Catalog Screen'),
      ),
    );
  }
}
