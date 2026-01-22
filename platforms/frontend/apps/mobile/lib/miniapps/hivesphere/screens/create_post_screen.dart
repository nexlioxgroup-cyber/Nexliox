// Create Post Screen
// FR-HIV2 - Create Post Screen
import 'package:flutter/material.dart';

class HiveSphereCreatePostScreen extends StatefulWidget {
  const HiveSphereCreatePostScreen({super.key});

  @override
  State<HiveSphereCreatePostScreen> createState() =>
      _HiveSphereCreatePostScreenState();
}

class _HiveSphereCreatePostScreenState
    extends State<HiveSphereCreatePostScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Create Post')),
      body: const Center(child: Text('HiveSphere Create Post Screen')),
    );
  }
}
