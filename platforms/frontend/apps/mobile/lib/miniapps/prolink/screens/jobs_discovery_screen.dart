// Jobs Discovery Screen
// FR-PRO1.25 - Jobs Discovery Screen
import 'package:flutter/material.dart';

class ProLinkJobsDiscoveryScreen extends StatefulWidget {
  const ProLinkJobsDiscoveryScreen({super.key});

  @override
  State<ProLinkJobsDiscoveryScreen> createState() =>
      _ProLinkJobsDiscoveryScreenState();
}

class _ProLinkJobsDiscoveryScreenState
    extends State<ProLinkJobsDiscoveryScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Jobs Discovery')),
      body: const Center(child: Text('ProLink Jobs Discovery Screen')),
    );
  }
}
