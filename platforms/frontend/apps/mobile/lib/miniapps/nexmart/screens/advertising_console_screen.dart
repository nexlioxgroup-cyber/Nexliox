// Advertising Console Screen
// FR-NEX1 - Advertising Console Screen
import 'package:flutter/material.dart';

class AdvertisingConsoleScreen extends StatefulWidget {
  const AdvertisingConsoleScreen({super.key});

  @override
  State<AdvertisingConsoleScreen> createState() =>
      _AdvertisingConsoleScreenState();
}

class _AdvertisingConsoleScreenState extends State<AdvertisingConsoleScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Advertising Console')),
      body: const Center(child: Text('Advertising Console Screen')),
    );
  }
}
