// Community Screen
// FR-HIV3 - Community Screen
import 'package:flutter/material.dart';

class HiveSphereCommunityScreen extends StatefulWidget {
  const HiveSphereCommunityScreen({super.key});

  @override
  State<HiveSphereCommunityScreen> createState() =>
      _HiveSphereCommunityScreenState();
}

class _HiveSphereCommunityScreenState extends State<HiveSphereCommunityScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Community')),
      body: const Center(child: Text('HiveSphere Community Screen')),
    );
  }
}
