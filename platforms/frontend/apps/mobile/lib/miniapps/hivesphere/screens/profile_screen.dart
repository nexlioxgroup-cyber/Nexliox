// Profile Screen
// FR-HIV4 - Profile Screen
import 'package:flutter/material.dart';

class HiveSphereProfileScreen extends StatefulWidget {
  const HiveSphereProfileScreen({super.key});

  @override
  State<HiveSphereProfileScreen> createState() =>
      _HiveSphereProfileScreenState();
}

class _HiveSphereProfileScreenState extends State<HiveSphereProfileScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: const Center(child: Text('HiveSphere Profile Screen')),
    );
  }
}
