// Saved Screen
// FR-HIV1.2 - Saved Screen
import 'package:flutter/material.dart';

class HiveSphereSavedScreen extends StatefulWidget {
  const HiveSphereSavedScreen({super.key});

  @override
  State<HiveSphereSavedScreen> createState() => _HiveSphereSavedScreenState();
}

class _HiveSphereSavedScreenState extends State<HiveSphereSavedScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Saved'),
        backgroundColor: Colors.orange,
        foregroundColor: Colors.white,
      ),
      body: const Center(
        child: Text('Saved Screen'),
      ),
    );
  }
}
