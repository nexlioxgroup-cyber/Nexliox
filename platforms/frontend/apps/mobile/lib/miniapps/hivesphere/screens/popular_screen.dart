// Popular Screen
// FR-HIV1.2 - Popular Screen
import 'package:flutter/material.dart';

class HiveSpherePopularScreen extends StatefulWidget {
  const HiveSpherePopularScreen({super.key});

  @override
  State<HiveSpherePopularScreen> createState() =>
      _HiveSpherePopularScreenState();
}

class _HiveSpherePopularScreenState extends State<HiveSpherePopularScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Popular')),
      body: const Center(child: Text('HiveSphere Popular Screen')),
    );
  }
}
