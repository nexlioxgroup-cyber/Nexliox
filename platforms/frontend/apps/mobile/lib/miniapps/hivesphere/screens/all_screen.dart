// All Screen
// FR-HIV1.3 - All Screen
import 'package:flutter/material.dart';

class HiveSphereAllScreen extends StatefulWidget {
  const HiveSphereAllScreen({super.key});

  @override
  State<HiveSphereAllScreen> createState() => _HiveSphereAllScreenState();
}

class _HiveSphereAllScreenState extends State<HiveSphereAllScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('All')),
      body: const Center(child: Text('HiveSphere All Screen')),
    );
  }
}
