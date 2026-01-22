// Brand Registry Screen
// FR-NEX1 - Brand Registry Screen
import 'package:flutter/material.dart';

class BrandRegistryScreen extends StatefulWidget {
  const BrandRegistryScreen({super.key});

  @override
  State<BrandRegistryScreen> createState() => _BrandRegistryScreenState();
}

class _BrandRegistryScreenState extends State<BrandRegistryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Brand Registry')),
      body: const Center(child: Text('Brand Registry Screen')),
    );
  }
}
