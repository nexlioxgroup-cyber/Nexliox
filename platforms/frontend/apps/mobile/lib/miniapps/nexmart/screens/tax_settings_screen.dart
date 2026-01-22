// Tax Settings Screen
// FR-NEX1 - Tax Settings Screen
import 'package:flutter/material.dart';

class TaxSettingsScreen extends StatefulWidget {
  const TaxSettingsScreen({super.key});

  @override
  State<TaxSettingsScreen> createState() => _TaxSettingsScreenState();
}

class _TaxSettingsScreenState extends State<TaxSettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Tax Settings')),
      body: const Center(child: Text('Tax Settings Screen')),
    );
  }
}
